const OWNER = "31b0n3";
const REPOSITORY = "write-up";
const BRANCH = "main";
const REFRESH_SECONDS = 300;
const RAW_HOST = "https://raw.githubusercontent.com";

interface TreeNode {
  path: string;
  type: string;
  size?: number;
}

interface TreeResponse {
  tree?: TreeNode[];
  truncated?: boolean;
}

export interface WriteupEntry {
  title: string;
  path: string;
  readmePath?: string;
  href: string;
  githubHref?: string;
  file?: string;
  size?: number;
}

export interface WriteupCollection {
  id: string;
  title: string;
  path: string;
  href: string;
  total: number;
  entries: WriteupEntry[];
}

const COLLECTION_TITLES: Record<string, string> = {
  "PWNTrain/DREAMHACK/MSWN": "DREAMHACK / MSWN",
  "PWNTrain/Eschaton_CTF_2026": "Eschaton CTF 2026",
  "PWNTrain/KCSC/ENTRANCE_2022": "KCSC / Entrance 2022",
  "PWNTrain/KCSC/ENTRANCE_2025": "KCSC / Entrance 2025",
  "PWNTrain/PWNABLE": "PWNABLE",
  "PWNTrain/Training": "Training",
};

const COLLECTION_ORDER = [
  "PWNTrain/KCSC/ENTRANCE_2025",
  "PWNTrain/Eschaton_CTF_2026",
  "PWNTrain/DREAMHACK/MSWN",
  "PWNTrain/KCSC/ENTRANCE_2022",
  "PWNTrain/PWNABLE",
  "PWNTrain/Training",
];

function githubPath(path: string) {
  return path.split("/").map(encodeURIComponent).join("/");
}

function readmeHref(path: string) {
  return "/security/writeup/" + path.split("/").map(encodeURIComponent).join("/");
}

export const archiveFallback: WriteupCollection[] = COLLECTION_ORDER.map((item) => ({
  id: item,
  path: item,
  title: COLLECTION_TITLES[item],
  href: 'https://github.com/' + OWNER + '/' + REPOSITORY + '/tree/' + BRANCH + '/' + githubPath(item),
  total: 0,
  entries: [],
}));

function collectionPath(path: string) {
  const parts = path.split("/");
  if (parts[0] !== "PWNTrain") return null;
  if (parts[1] === "KCSC" && parts[2]) return parts.slice(0, 3).join("/");
  if (parts[1] === "DREAMHACK" && parts[2]) {
    return parts.slice(0, 3).join("/");
  }
  if (parts[1]) return parts.slice(0, 2).join("/");
  return null;
}

function makeEntry(path: string, prefix: string, size?: number): WriteupEntry {
  const directory = path.split("/").slice(0, -1).join("/");
  const relative = directory.slice(prefix.length + 1) || directory;
  const githubHref = `https://github.com/${OWNER}/${REPOSITORY}/tree/${BRANCH}/${githubPath(directory)}`;
  return {
    title: relative.replaceAll("_", " "),
    path: directory,
    readmePath: path,
    file: path.split('/').pop(),
    size,
    href: readmeHref(path),
    githubHref,
  };
}

export async function getWriteupCollections(): Promise<WriteupCollection[] | null> {
  try {
    const response = await fetch(
      `https://api.github.com/repos/${OWNER}/${REPOSITORY}/git/trees/${BRANCH}?recursive=1`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "31b0n3-portfolio",
          "X-GitHub-Api-Version": "2022-11-28",
        },
        next: { revalidate: REFRESH_SECONDS },
        signal: AbortSignal.timeout(6000),
      }
    );
    if (!response.ok) return null;

    const data = (await response.json()) as TreeResponse;
    if (data.truncated || !Array.isArray(data.tree)) return null;
    const readmes = data.tree.filter(
      (node) =>
        node.type === "blob" &&
        /^PWNTrain\/.+\/readme\.md$/i.test(node.path)
    );
    const grouped = new Map<string, WriteupEntry[]>();

    for (const readme of readmes) {
      const prefix = collectionPath(readme.path);
      if (!prefix) continue;
      const entries = grouped.get(prefix) ?? [];
      entries.push(makeEntry(readme.path, prefix, readme.size));
      grouped.set(prefix, entries);
    }

    return [...grouped.entries()]
      .map(([path, entries]) => ({
        id: path,
        title: COLLECTION_TITLES[path] ?? path,
        path,
        href: `https://github.com/${OWNER}/${REPOSITORY}/tree/${BRANCH}/${githubPath(path)}`,
        total: entries.length,
        entries: entries.sort((a, b) => a.path.localeCompare(b.path)),
      }))
      .sort(
        (a, b) =>
          (COLLECTION_ORDER.indexOf(a.id) === -1
            ? Number.MAX_SAFE_INTEGER
            : COLLECTION_ORDER.indexOf(a.id)) -
          (COLLECTION_ORDER.indexOf(b.id) === -1
            ? Number.MAX_SAFE_INTEGER
            : COLLECTION_ORDER.indexOf(b.id))
      );
  } catch {
    return null;
  }
}

async function limitedText(response: Response, maxBytes: number) {
  if (!response.body || Number(response.headers.get("content-length") ?? 0) > maxBytes) {
    throw new Error("Invalid GitHub README response");
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let length = 0;
  let result = "";
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) return result + decoder.decode();
      length += chunk.value.length;
      if (length > maxBytes) throw new Error("GitHub README is too large");
      result += decoder.decode(chunk.value, { stream: true });
    }
  } catch (error) {
    await reader.cancel().catch(() => {});
    throw error;
  } finally {
    reader.releaseLock();
  }
}

export async function getWriteupMarkdown(readmePath: string) {
  try {
    const parts = readmePath.split("/");
    if (parts.length < 3 || parts.length > 12 || parts[0] !== "PWNTrain" ||
        !/^readme\.md$/i.test(parts.at(-1) ?? "") ||
        parts.some((part) => !part || part === "." || part === ".." || part.includes("\\") || part.length > 180)) {
      return { status: "missing" } as const;
    }

    const path = githubPath(readmePath);
    const response = await fetch(`${RAW_HOST}/${OWNER}/${REPOSITORY}/${BRANCH}/${path}`, {
      headers: { Accept: "text/plain" },
      redirect: "error",
      next: { revalidate: REFRESH_SECONDS },
      signal: AbortSignal.timeout(6000),
    });
    if (response.status === 404) return { status: "missing" } as const;
    if (!response.ok) return { status: "unavailable" } as const;
    const markdown = await limitedText(response, 512_000);
    const title = parts.at(-2)!.replaceAll("_", " ");
    return markdown.trim()
      ? { status: "ready", markdown, title, path: parts.slice(0, -1).join("/") }
      : { status: "missing" } as const;
  } catch {
    return { status: "unavailable" } as const;
  }
}

export function writeupImageUrl(readmePath: string, relative: string): string | null {
  if (relative.length > 500 || !/^PWNTrain\/(?:[^/]+\/)*readme\.md$/i.test(readmePath)) return null;
  const clean = relative.trim().replace(/^<(.*)>$/, "$1");
  if (/^https:\/\//i.test(clean)) {
    try {
      const url = new URL(clean);
      if (url.hostname === "raw.githubusercontent.com") return url.href;
      const blob = url.pathname.match(/^\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/(.+)$/);
      if (url.hostname === "github.com" && blob && blob[1] === OWNER && blob[2] === REPOSITORY) {
        return `${RAW_HOST}/${OWNER}/${REPOSITORY}/${blob[3]}/${blob[4]}`;
      }
      return null;
    } catch {
      return null;
    }
  }
  if (/^(?:\/\/|[a-z][a-z\d+.-]*:)/i.test(clean) || clean.startsWith("/")) return null;
  const base = readmePath.split("/").slice(0, -1);
  try {
    for (const rawSegment of clean.split(/[?#]/, 1)[0].split("/")) {
      const segment = decodeURIComponent(rawSegment);
      if (!segment || segment === ".") continue;
      if (segment === "..") {
        if (base.length <= 1) return null;
        base.pop();
        continue;
      }
      if (segment.startsWith(".")) return null;
      base.push(segment);
    }
    if (!base[0] || base[0] !== "PWNTrain" || !/\.(png|jpe?g|gif|webp|avif|svg)$/i.test(base.at(-1) ?? "")) return null;
    return `${RAW_HOST}/${OWNER}/${REPOSITORY}/${BRANCH}/${githubPath(base.join("/"))}`;
  } catch {
    return null;
  }
}
