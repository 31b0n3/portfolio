const OWNER = "31b0n3";
const REPOSITORY = "write-up";
const BRANCH = "main";

interface TreeNode {
  path: string;
  type: string;
}

interface TreeResponse {
  tree?: TreeNode[];
}

export interface WriteupEntry {
  title: string;
  path: string;
  href: string;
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

function makeEntry(path: string, prefix: string): WriteupEntry {
  const directory = path.split("/").slice(0, -1).join("/");
  const relative = directory.slice(prefix.length + 1) || directory;
  return {
    title: relative.replaceAll("_", " "),
    path: directory,
    href: `https://github.com/${OWNER}/${REPOSITORY}/tree/${BRANCH}/${githubPath(directory)}`,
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
        next: { revalidate: 1800 },
      }
    );
    if (!response.ok) return null;

    const data = (await response.json()) as TreeResponse;
    const readmes = (data.tree ?? []).filter(
      (node) =>
        node.type === "blob" &&
        /^PWNTrain\/.+\/readme\.md$/i.test(node.path)
    );
    const grouped = new Map<string, WriteupEntry[]>();

    for (const readme of readmes) {
      const prefix = collectionPath(readme.path);
      if (!prefix) continue;
      const entries = grouped.get(prefix) ?? [];
      entries.push(makeEntry(readme.path, prefix));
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
