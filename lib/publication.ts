const ROOT = "portfolio-notes";
const REPO = "31b0n3/write-up";
const HOST = "https://raw.githubusercontent.com";
const REF_URL = "https://api.github.com/repos/" + REPO + "/git/ref/heads/main";
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SHA = /^[a-f0-9]{40}$/i;
const REFRESH = 300;

export type PublishedEntry = { slug: string; title: string; summary: string };
export type PublicationIndex = { status: "ready"; sha: string; entries: PublishedEntry[] } | { status: "missing" | "unavailable"; entries: [] };
type GithubFetch = (url: string, init: RequestInit & { next?: { revalidate: number } }) => Promise<Response>;

export function validPublicationSlug(slug: string) {
  return slug.length <= 70 && SLUG.test(slug);
}

function urlAt(sha: string, segments: string[]) {
  return HOST + "/" + REPO + "/" + sha + "/" + segments.map(encodeURIComponent).join("/");
}

async function limitedText(response: Response, max: number) {
  if (!response.body || Number(response.headers.get("content-length") ?? 0) > max) throw Error("Invalid publication response");
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let length = 0;
  let result = "";
  try {
    while (true) {
      const entry = await reader.read();
      if (entry.done) return result + decoder.decode();
      length += entry.value.length;
      if (length > max) throw Error("Publication response too large");
      result += decoder.decode(entry.value, { stream: true });
    }
  } catch (error) {
    await reader.cancel().catch(() => {});
    throw error;
  } finally { reader.releaseLock(); }
}

function request(fetcher: GithubFetch, url: string, accept: string) {
  return fetcher(url, {
    headers: { Accept: accept },
    redirect: "error",
    signal: AbortSignal.timeout(5500),
    next: { revalidate: REFRESH },
  });
}

export async function getPublicationIndex(fetcher: GithubFetch = fetch): Promise<PublicationIndex> {
  try {
    const ref = await request(fetcher, REF_URL, "application/vnd.github+json");
    if (!ref.ok) return { status: "unavailable", entries: [] };
    const data = JSON.parse(await limitedText(ref, 16_384)) as { object?: { sha?: unknown } };
    const sha = data.object?.sha;
    if (typeof sha !== "string" || !SHA.test(sha)) return { status: "unavailable", entries: [] };
    const manifest = await request(fetcher, urlAt(sha, [ROOT, "index.json"]), "text/plain");
    if (manifest.status === 404) return { status: "missing", entries: [] };
    if (!manifest.ok) return { status: "unavailable", entries: [] };
    const index = JSON.parse(await limitedText(manifest, 32_768)) as { version?: unknown; articles?: unknown };
    if (index?.version !== 1 || !Array.isArray(index.articles) || index.articles.length > 100) throw Error("Invalid publication manifest");
    const seen = new Set<string>();
    const entries: PublishedEntry[] = [];
    for (const item of index.articles) {
      if (!item || item.published !== true || item.reviewed !== true || typeof item.slug !== "string" ||
          !validPublicationSlug(item.slug) || seen.has(item.slug) || typeof item.title !== "string" ||
          typeof item.summary !== "string" || !item.title.trim() || item.title.length > 140 ||
          !item.summary.trim() || item.summary.length > 340) continue;
      seen.add(item.slug);
      entries.push({ slug: item.slug, title: item.title.trim(), summary: item.summary.trim() });
    }
    return { status: "ready", sha, entries };
  } catch { return { status: "unavailable", entries: [] }; }
}

export async function getPublishedMarkdown(index: PublicationIndex, slug: string, fetcher: GithubFetch = fetch) {
  if (index.status !== "ready" || !SHA.test(index.sha) || !validPublicationSlug(slug) || !index.entries.some((entry) => entry.slug === slug)) {
    return { status: "missing" } as const;
  }
  try {
    let result = await request(fetcher, urlAt(index.sha, [ROOT, slug, "README.md"]), "text/plain");
    if (result.status === 404) result = await request(fetcher, urlAt(index.sha, [ROOT, slug, "Readme.md"]), "text/plain");
    if (result.status === 404) return { status: "missing" } as const;
    if (!result.ok) return { status: "unavailable" } as const;
    const markdown = await limitedText(result, 96_000);
    return markdown.trim() ? { status: "ready", markdown, sha: index.sha } as const : { status: "missing" } as const;
  } catch { return { status: "unavailable" } as const; }
}

export function publicationImage(sha: string, slug: string, relative: string): string | null {
  if (!SHA.test(sha) || !validPublicationSlug(slug) || relative.length > 340) return null;
  let clean = relative.trim().replace(/^<(.*)>$/, "$1");
  if (clean.startsWith("./")) clean = clean.slice(2);
  const parts = clean.split("/");
  if (parts.length < 2 || parts.length > 6 || parts[0] !== "images") return null;
  try {
    const segments = parts.map((segment) => decodeURIComponent(segment));
    if (segments.some((segment) => !segment || segment === "." || segment === ".." || segment.startsWith(".") ||
        !/^[\p{L}\p{M}\p{N} ._()-]{1,100}$/u.test(segment))) return null;
    if (!/\.(png|jpe?g|webp|avif)$/i.test(segments.at(-1) ?? "")) return null;
    return urlAt(sha, [ROOT, slug, ...segments]);
  } catch { return null; }
}
