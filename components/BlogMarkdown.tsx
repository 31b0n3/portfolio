import type { MarkdownBlock } from "@/lib/publication-markdown";

const inlinePattern = /(`[^`]+?`|\*\*[^*]+?\*\*|\*[^*]+?\*|\[[^\]]+\]\([^)]+\))/g;
function inline(text: string, externalLinks: boolean) {
  return text.split(inlinePattern).map((word, i) => {
    if (word.startsWith("`") && word.endsWith("`") && word.length > 2)
      return <code key={i} className="rounded bg-accent-soft px-1 text-sm text-fg">{word.slice(1, -1)}</code>;
    if (word.startsWith("**") && word.endsWith("**") && word.length > 4)
      return <strong key={i} className="font-semibold text-fg">{word.slice(2, -2)}</strong>;
    if (word.startsWith("*") && word.endsWith("*") && word.length > 2) return <em key={i}>{word.slice(1, -1)}</em>;
    const link = word.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      if (/^#[\p{L}\p{N}-]+$/u.test(link[2]))
        return <a key={i} href={link[2]} className="text-accent underline underline-offset-4">{link[1]}</a>;
      if (externalLinks && /^https:\/\/[^\s]+$/i.test(link[2]))
        return <a key={i} href={link[2]} rel="noreferrer" className="text-accent underline underline-offset-4">{link[1]}</a>;
      return link[1];
    }
    return word;
  });
}
const headingStyle = "scroll-mt-24 font-display font-semibold leading-tight tracking-tight";
export function ArticleBlock({ block, resolveImage, externalLinks = false }: { block: MarkdownBlock; resolveImage: (path: string) => string | null; externalLinks?: boolean }) {
  switch (block.type) {
    case "heading":
      if (block.depth === 4) return <h4 id={block.id} className={headingStyle + " mt-6 text-xl"}>{inline(block.text, externalLinks)}</h4>;
      if (block.depth === 3) return <h3 id={block.id} className={headingStyle + " mt-7 text-2xl"}>{inline(block.text, externalLinks)}</h3>;
      return <h2 id={block.id} className={headingStyle + " mt-9 text-3xl"}>{inline(block.text, externalLinks)}</h2>;
    case "paragraph":
      return <p className="mt-4 [overflow-wrap:anywhere] text-muted">{inline(block.text, externalLinks)}</p>;
    case "quote":
      return <blockquote className="mt-5 border-l-2 border-accent bg-accent-soft py-2 pl-4 text-muted">{inline(block.text, externalLinks)}</blockquote>;
    case "code":
      return <div className="mt-5 min-w-0 rounded-2xl border border-line bg-card-strong p-4">
        {block.language && <p className="mb-1 font-mono text-xs text-accent">{block.language}</p>}
        <pre tabIndex={0} aria-label="Khối mã" className="max-w-full overflow-auto font-mono text-sm"><code>{block.text}</code></pre>
      </div>;
    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return <Tag className={"mt-4 space-y-2 pl-5 text-muted marker:text-accent " + (block.ordered ? "list-decimal" : "list-disc")}>
        {block.items.map((item, i) => <li key={i} className="[overflow-wrap:anywhere]">{inline(item, externalLinks)}</li>)}
      </Tag>;
    }
    case "image": {
      const url = resolveImage(block.path);
      if (!url) return null;
      return (
        <figure className="glass mt-6 overflow-hidden rounded-2xl p-2">
          <img src={url} alt={block.alt} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="block w-full max-w-full rounded-xl object-contain" />
          {block.alt && <figcaption aria-hidden="true" className="px-3 pb-2 pt-3 text-center text-sm text-muted">{block.alt}</figcaption>}
        </figure>
      );
    }
  }
}

