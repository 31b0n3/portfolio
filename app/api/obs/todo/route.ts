
import { createHash, timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const key = "31b0n3:obs:todo:v1";
const initial = { revision: 0, title: "Buổi học hôm nay", theme: "peach", hideDone: false, tasks: [] };
const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" };
const response = (body: unknown, status = 200) => Response.json(body, { status, headers });
const failure = (status: number, error: string) => response({ error }, status);
const tokenPattern = /^[a-f0-9]{64}$/;
const validEditorKey = (key: string) => key.length >= 3 && key.length <= 128 && key === key.trim() && !/[\p{C}\u2028\u2029]/u.test(key);
const hash = (value: string) => createHash("sha256").update(value, "utf8").digest();
function auth(request: Request) {
  const edit = process.env.OBS_EDITOR_KEY || "", view = process.env.OBS_OVERLAY_KEY || "";
  if (!validEditorKey(edit) || !tokenPattern.test(view) || edit === view) return null;
  const authorization = request.headers.get("authorization") || "";
  const encoded = /^OBS-Editor ([A-Za-z0-9_-]{4,512})$/.exec(authorization);
  const bearer = /^Bearer ([a-f0-9]{64})$/.exec(authorization);
  if (encoded) {
    const bytes = Buffer.from(encoded[1], "base64url");
    if (bytes.toString("base64url") === encoded[1]) {
      try {
        const supplied = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
        if (validEditorKey(supplied)) return { edit: timingSafeEqual(hash(supplied), hash(edit)), view: false, overlayKey: view };
      } catch { /* Invalid UTF-8 is not a valid password. */ }
    }
  }
  if (bearer) {
    const supplied = Buffer.from(bearer[1], "ascii");
    return { edit: tokenPattern.test(edit) && timingSafeEqual(supplied, Buffer.from(edit)), view: timingSafeEqual(supplied, Buffer.from(view)), overlayKey: view };
  }
  return { edit: false, view: false, overlayKey: view };
}
function object(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? value as Record<string, unknown> : {};
}
function normalize(value: unknown) {
  const v = object(value);
  if (typeof v.revision !== "number" || !Number.isSafeInteger(v.revision) ||
      v.revision < 0 || v.revision >= Number.MAX_SAFE_INTEGER ||
      typeof v.title !== "string" || !v.title.trim() || v.title.length > 52 ||
      typeof v.theme !== "string" || !["peach", "jade", "lilac"].includes(v.theme) ||
      typeof v.hideDone !== "boolean" || !Array.isArray(v.tasks) || v.tasks.length > 12) return null;
  const ids = new Set();
  const tasks = [];
  for (const item of v.tasks) {
    const task = object(item);
    if (typeof task.id !== "string" || !/^[a-zA-Z0-9-]{1,48}$/.test(task.id) || ids.has(task.id) ||
        typeof task.text !== "string" || !task.text.trim() || task.text.length > 120 ||
        typeof task.done !== "boolean") return null;
    ids.add(task.id);
    tasks.push({ id: task.id, text: task.text.trim(), done: task.done });
  }
  return { revision: v.revision, title: v.title.trim(), theme: v.theme, hideDone: v.hideDone, tasks };
}
async function redis(command: Array<string | number>) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token || new URL(url).protocol !== "https:") throw Error("storage unavailable");
  const res = await fetch(url, {
    method: "POST", cache: "no-store", redirect: "error",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify(command), signal: AbortSignal.timeout(3500),
  });
  if (!res.ok) throw Error("storage unavailable");
  const reply = await res.json();
  if (reply.error) throw Error("storage unavailable");
  return reply.result as unknown;
}
const cas = [
  "local state = redis.call('GET', KEYS[1])",
  "local revision = 0",
  "if state then revision = cjson.decode(state).revision end",
  "if revision ~= tonumber(ARGV[1]) then return 0 end",
  "redis.call('SET', KEYS[1], ARGV[2])",
  "return 1",
].join("\n");
async function readBounded(request: Request) {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0, body = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 16384) { void reader.cancel().catch(() => {}); return null; }
      body += decoder.decode(value, { stream: true });
    }
    return normalize(JSON.parse(body + decoder.decode()));
  } catch { return null; }
}
export async function GET(request: Request) {
  const access = auth(request);
  if (!access) return failure(503, "configuration");
  if (!access.edit && !access.view) return failure(401, "login");
  try {
    const raw = await redis(["GET", key]);
    const state = raw === null ? initial : typeof raw === "string" ? normalize(JSON.parse(raw)) : null;
    if (!state) return failure(503, "storage");
    return response(access.edit ? { ...state, overlayKey: access.overlayKey } : state);
  } catch { return failure(503, "storage"); }
}
export async function PUT(request: Request) {
  const access = auth(request);
  if (!access) return failure(503, "configuration");
  if (!access.edit) return failure(403, "editor_only");
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") || "")) return failure(415, "json");
  const state = await readBounded(request);
  if (!state) return failure(400, "invalid");
  const next = { ...state, revision: state.revision + 1 };
  try {
    const saved = await redis(["EVAL", cas, 1, key, state.revision, JSON.stringify(next)]);
    if (saved === 0) return failure(409, "stale");
    if (saved !== 1) return failure(503, "storage");
    return response(next);
  } catch { return failure(503, "storage"); }
}
