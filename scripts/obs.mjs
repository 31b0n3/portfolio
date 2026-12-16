import { createServer } from "node:http";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { join, resolve } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const port = Number(process.env.OBS_PORT ?? 3211);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error("Invalid OBS_PORT");
const host = "127.0.0.1:" + port;
const origin = "http://" + host;
const dir = process.env.OBS_DATA_DIR ? resolve(process.env.OBS_DATA_DIR) : join(root, ".obs-todo");
const dataFile = join(dir, "state.json");

const assets = new Map([
  ["/", ["index.html", "text/html"]],
  ["/tdl", ["index.html", "text/html"]],
  ["/tdl/index.html", ["index.html", "text/html"]],
  ["/overlay", ["overlay.html", "text/html"]],
  ["/tdl/overlay", ["overlay.html", "text/html"]],
  ["/tdl/overlay.html", ["overlay.html", "text/html"]],
  ["/tdl/style.css", ["style.css", "text/css"]],
  ["/tdl/app.js", ["app.js", "text/javascript"]],
]);

const defaults = { revision: 0, title: "Buổi học hôm nay", theme: "peach", hideDone: false, tasks: [] };
const themes = new Set(["peach", "jade", "lilac"]);
function normalize(value) {
  if (!value || !Number.isSafeInteger(value.revision) || value.revision < 0 ||
      typeof value.title !== "string" || !value.title.trim() || value.title.length > 52 ||
      !themes.has(value.theme) || typeof value.hideDone !== "boolean" ||
      !Array.isArray(value.tasks) || value.tasks.length > 12) return null;
  const ids = new Set();
  const tasks = [];
  for (const task of value.tasks) {
    if (!task || typeof task.id !== "string" || !/^[a-zA-Z0-9-]{1,48}$/.test(task.id) || ids.has(task.id) ||
        typeof task.text !== "string" || !task.text.trim() || task.text.length > 120 ||
        typeof task.done !== "boolean") return null;
    ids.add(task.id);
    tasks.push({ id: task.id, text: task.text.trim(), done: task.done });
  }
  return { revision: value.revision, title: value.title.trim(), theme: value.theme, hideDone: value.hideDone, tasks };
}

let state = defaults;
try {
  state = normalize(JSON.parse(await readFile(dataFile, "utf8")));
  if (!state) throw Error("Invalid saved to-do list");
} catch (error) {
  if (error.code !== "ENOENT") {
    console.error("Cannot read the saved to-do list. The file was not changed.", error.message);
    process.exit(1);
  }
}

let queue = Promise.resolve();
async function persist(next) {
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const temp = join(dir, "." + randomUUID() + ".tmp");
  try {
    await writeFile(temp, JSON.stringify(next) + "\n", { flag: "wx", mode: 0o600 });
    await rename(temp, dataFile);
  } finally {
    await rm(temp, { force: true }).catch(() => {});
  }
}

function send(res, code, body, type = "application/json") {
  res.writeHead(code, { "Content-Type": type + "; charset=utf-8" });
  res.end(body);
}
const error = (res, status, code) => send(res, status, JSON.stringify({ error: code }));
const json = (res, value) => send(res, 200, JSON.stringify(value));

const server = createServer({ requestTimeout: 10000, headersTimeout: 6000 }, async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Content-Security-Policy", "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; img-src 'self' data:; base-uri 'none'; form-action 'self'");
  if (req.headers.host !== host) return error(res, 403, "host");
  if (!req.url?.startsWith("/")) return error(res, 400, "url");
  const pathname = req.url.split("?")[0];
  if (pathname === "/api/todo") {
    if (req.headers["sec-fetch-site"] === "cross-site" || (req.headers.origin && req.headers.origin !== origin))
      return error(res, 403, "origin");
    if (req.method === "GET") return json(res, state);
    if (req.method !== "PUT") return error(res, 405, "method");
    if (req.headers.origin !== origin || !/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"] || ""))
      return error(res, 403, "origin");
    let size = 0;
    const chunks = [];
    try {
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 16384) {
          error(res, 413, "too_large");
          return;
        }
        chunks.push(chunk);
      }
      const next = normalize(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      if (!next) return error(res, 400, "invalid");
      const save = queue.then(async () => {
        if (next.revision !== state.revision) return error(res, 409, "stale");
        next.revision = state.revision + 1;
        await persist(next);
        state = next;
        json(res, state);
      });
      queue = save.catch(() => {});
      try { await save; } catch { error(res, 500, "storage"); }
    } catch { if (!res.headersSent) error(res, 400, "invalid"); }
    return;
  }
  const asset = assets.get(pathname);
  if (!asset || req.method !== "GET") return error(res, 404, "not_found");
  try {
    const [file, mime] = asset;
    send(res, 200, await readFile(join(root, "public", "tdl", file)), mime);
  } catch { error(res, 500, "asset"); }
});

server.on("error", (error) => { console.error("OBS widget:", error.message); process.exitCode = 1; });
server.listen(port, "127.0.0.1", () => {
  console.log("Trang điều khiển: " + origin + "/");
  console.log("URL Browser Source: " + origin + "/overlay");
});
