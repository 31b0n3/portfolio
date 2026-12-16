import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parsePublishedMarkdown } from "./publication-markdown";

const root = join(process.cwd(), "blog");
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const filePattern = /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}\.(?:png|jpe?g|webp|gif)$/i;
const articleLimit = 64 * 1024;
const imageLimit = 8 * 1024 * 1024;
function list(path: string) {
  try { return readdirSync(path, { withFileTypes: true }); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return []; throw error; }
}
function file(path: string, max: number) {
  try {
    const stat = lstatSync(path);
    return stat.isFile() && stat.size <= max ? readFileSync(path) : null;
  } catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return null; throw error; }
}
export function repositoryPost(slug: string) {
  if (slug.length > 80 || !slugPattern.test(slug) || !list(root).some((entry) => entry.isDirectory() && entry.name === slug)) return null;
  const markdown = file(join(root, slug, "README.md"), articleLimit)?.toString("utf8").replace(/^\uFEFF/, "").trim();
  const match = markdown?.match(/^#\s+([^\r\n]+)(?:\r?\n|$)/);
  if (!markdown || !match) return null;
  const title = match[1].trim();
  if (!title || title.length > 150) return null;
  const blocks = parsePublishedMarkdown(markdown);
  const description = blocks[0]?.type === "paragraph" ? blocks[0].text : "";
  const summary = description.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*\x60]/g, "").slice(0, 240);
  if (description && description.length <= 240) blocks.shift();
  if (!blocks.length && !summary) return null;
  const minutes = Math.max(1, Math.ceil(markdown.split(/\s+/).length / 220));
  return { slug, title, summary, blocks, minutes };
}
export function repositoryPosts() {
  return list(root).filter((entry) => entry.isDirectory()).map((entry) => repositoryPost(entry.name))
    .filter((post): post is NonNullable<typeof post> => post !== null).sort((a, b) => a.slug.localeCompare(b.slug));
}
export function repositoryImage(slug: string, name: string) {
  if (!filePattern.test(name) || !repositoryPost(slug)) return null;
  if (!list(join(root, slug)).some((entry) => entry.isDirectory() && entry.name === "img")) return null;
  const data = file(join(root, slug, "img", name), imageLimit);
  if (!data) return null;
  const ext = name.split(".").pop()?.toLowerCase();
  let mime: string;
  switch (ext) {
    case "png": if (data.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") return null; mime = "image/png"; break;
    case "jpg": case "jpeg": if (data.subarray(0, 3).toString("hex") !== "ffd8ff") return null; mime = "image/jpeg"; break;
    case "gif": if (!["GIF87a", "GIF89a"].includes(data.toString("ascii", 0, 6))) return null; mime = "image/gif"; break;
    case "webp": if (data.toString("ascii", 0, 4) !== "RIFF" || data.toString("ascii", 8, 12) !== "WEBP") return null; mime = "image/webp"; break;
    default: return null;
  }
  return { data, mime };
}
export function repositoryImageUrl(slug: string, path: string) {
  const match = /^(?:\.\/)?img\/([^/]+)$/.exec(path);
  if (!match || !repositoryImage(slug, match[1])) return null;
  return "/blog-media/" + slug + "/" + encodeURIComponent(match[1]);
}
export function repositoryImageParams() {
  return repositoryPosts().flatMap(({ slug, blocks }) => {
    const names = new Set<string>();
    for (const block of blocks) {
      if (block.type !== "image") continue;
      const url = repositoryImageUrl(slug, block.path);
      if (url) names.add(url.split("/").at(-1)!);
    }
    return [...names].map((file) => ({ slug, file }));
  });
}
