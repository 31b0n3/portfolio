export type MarkdownBlock =
  | { type: "heading"; depth: 2 | 3 | 4; id: string; text: string }
  | { type: "paragraph" | "quote"; text: string }
  | { type: "code"; text: string; language: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "image"; alt: string; path: string };

const heading = /^(#{1,6})\s+(.+?)\s*#*\s*$/;
const bullet = /^\s*(?:(\d+)[.)]|[-+*])\s+(.+)$/;
const fence = /^ {0,3}(`{3,}|~{3,})\s*([\w+-]{0,24})\s*$/;
const image = /^!\[([^\]]*)\]\(\s*(<[^>]+>|[^)]+?)\s*\)\s*$/;
const linesOf = (text: string) => text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split("\n");
function headingId(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{Mark}/gu, "").replace(/đ/g, "d")
    .replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 75) || "muc";
}

export function parsePublishedMarkdown(text: string): MarkdownBlock[] {
  const lines = linesOf(text);
  const blocks: MarkdownBlock[] = [];
  const ids = new Set<string>(["note-body", "read-more", "in-this-note"]);
  let initial = true;
  let i = 0;
  while (i < lines.length && blocks.length < 600) {
    const line = lines[i++].trim();
    if (!line) continue;
    const start = line.match(fence);
    if (start) {
      const closing = new RegExp("^ {0,3}" + start[1][0] + "{" + start[1].length + ",}\\s*$");
      let end = i;
      while (end < lines.length && !closing.test(lines[end])) end++;
      blocks.push({ type: "code", language: start[2], text: lines.slice(i, end).join("\n") });
      i = Math.min(end + 1, lines.length);
    } else {
      const title = line.match(heading);
      const picture = line.match(image);
      const item = line.match(bullet);
      if (title) {
        if (initial && title[1].length === 1) { initial = false; continue; }
        const base = headingId(title[2]);
        let id = base;
        for (let suffix = 2; ids.has(id); suffix++) id = base + "-" + suffix;
        ids.add(id);
        const depth = Math.max(2, Math.min(4, title[1].length)) as 2 | 3 | 4;
        blocks.push({ type: "heading", depth, id, text: title[2] });
      } else if (picture) {
        blocks.push({ type: "image", alt: picture[1].trim(), path: picture[2] });
      } else if (item) {
        const ordered = !!item[1];
        const items = [item[2]];
        let next = lines[i]?.match(bullet);
        while (next && !!next[1] === ordered) { items.push(next[2]); i++; next = lines[i]?.match(bullet); }
        blocks.push({ type: "list", ordered, items });
      } else if (line.startsWith(">")) {
        const quote = [line.replace(/^>\s?/, "")];
        while (lines[i]?.trimStart().startsWith(">")) quote.push(lines[i++].trimStart().replace(/^>\s?/, ""));
        blocks.push({ type: "quote", text: quote.join(" ") });
      } else {
        const paragraph = [line];
        while (i < lines.length && lines[i].trim() && !heading.test(lines[i].trim()) && !fence.test(lines[i].trim()) &&
            !image.test(lines[i].trim()) && !bullet.test(lines[i].trim()) && !lines[i].trim().startsWith(">")) {
          paragraph.push(lines[i++].trim());
        }
        blocks.push({ type: "paragraph", text: paragraph.join(" ") });
      }
    }
    initial = false;
  }
  return blocks;
}
