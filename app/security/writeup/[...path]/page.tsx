import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { ReadingProgress } from "@/components/ReadingProgress";
import { getWriteupMarkdown, writeupImageUrl } from "@/lib/github";
import { parsePublishedMarkdown, type MarkdownBlock } from "@/lib/publication-markdown";

type Props = { params: Promise<{ path: string[] }> };
export const revalidate = 300;
export function generateStaticParams() { return []; }

function validPath(path: string[]) {
  return path.length >= 2 && path.length <= 12 && path.every((part) =>
    part.length > 0 && part.length <= 180 && part !== "." && part !== ".." && !part.includes("/")
  );
}

function githubReadmeHref(path: string) {
  return "https://github.com/31b0n3/write-up/blob/main/" + path.split("/").map(encodeURIComponent).join("/");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path } = await params;
  if (!validPath(path)) return {};
  const article = await getWriteupMarkdown(path.join("/"));
  return article.status === "ready" ? { title: article.title, description: `Write-up ${article.title} của 31b0n3.` } : {};
}

const inlinePattern = /(`[^`]+?`|\*\*[^*]+?\*\*|\*[^*]+?\*|\[[^\]]+\]\([^)]+\))/g;
function inline(text: string) {
  return text.split(inlinePattern).map((word, i) => {
    if (word.startsWith("`") && word.endsWith("`") && word.length > 2)
      return <code key={i} className="rounded bg-accent-soft px-1 text-sm text-fg">{word.slice(1, -1)}</code>;
    if (word.startsWith("**") && word.endsWith("**") && word.length > 4)
      return <strong key={i} className="font-semibold text-fg">{word.slice(2, -2)}</strong>;
    if (word.startsWith("*") && word.endsWith("*") && word.length > 2)
      return <em key={i}>{word.slice(1, -1)}</em>;
    const link = word.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link && (/^https:\/\//i.test(link[2]) || /^#[\p{L}\p{N}_-]+$/u.test(link[2]))) {
      return <a key={i} href={link[2]} className="text-accent underline underline-offset-4" {...(/^https:\/\//i.test(link[2]) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{link[1]}</a>;
    }
    return word;
  });
}

const headingStyle = "scroll-mt-24 font-display font-semibold leading-tight tracking-tight";
function ArticleBlock({ block, readmePath }: { block: MarkdownBlock; readmePath: string }) {
  switch (block.type) {
    case "heading":
      if (block.depth === 4) return <h4 id={block.id} className={headingStyle + " mt-6 text-xl"}>{inline(block.text)}</h4>;
      if (block.depth === 3) return <h3 id={block.id} className={headingStyle + " mt-7 text-2xl"}>{inline(block.text)}</h3>;
      return <h2 id={block.id} className={headingStyle + " mt-9 text-3xl"}>{inline(block.text)}</h2>;
    case "paragraph":
      return <p className="mt-4 [overflow-wrap:anywhere] text-muted">{inline(block.text)}</p>;
    case "quote":
      return <blockquote className="mt-5 border-l-2 border-accent bg-accent-soft py-2 pl-4 text-muted">{inline(block.text)}</blockquote>;
    case "code":
      return <div className="mt-5 min-w-0 rounded-2xl border border-line bg-card-strong p-4">
        {block.language && <p className="mb-1 font-mono text-xs text-accent">{block.language}</p>}
        <pre tabIndex={0} aria-label="Khối mã" className="max-w-full overflow-auto font-mono text-sm"><code>{block.text}</code></pre>
      </div>;
    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return <Tag className={"mt-4 space-y-2 pl-5 text-muted marker:text-accent " + (block.ordered ? "list-decimal" : "list-disc")}>
        {block.items.map((item, i) => <li key={i} className="[overflow-wrap:anywhere]">{inline(item)}</li>)}
      </Tag>;
    }
    case "image": {
      const url = writeupImageUrl(readmePath, block.path);
      if (!url) return null;
      return <figure className="glass mt-6 overflow-hidden rounded-2xl p-2">
        <img src={url} alt={block.alt} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="block w-full max-w-full rounded-xl object-contain" />
        {block.alt && <figcaption aria-hidden="true" className="px-3 pb-2 pt-3 text-center text-sm text-muted">{block.alt}</figcaption>}
      </figure>;
    }
  }
}

function Unavailable() {
  return <section className="mx-auto max-w-3xl px-4 py-16 sm:px-8">
    <h1 className="font-display text-3xl font-semibold">Chưa tải được write-up từ GitHub</h1>
    <p className="mt-3 text-muted">Bạn có thể thử lại sau hoặc quay về danh sách write-up.</p>
    <Link href="/security#archive" className="mt-5 inline-flex min-h-11 items-center text-accent underline underline-offset-4">Về danh sách write-up</Link>
  </section>;
}

export default async function WriteupPage({ params }: Props) {
  const { path } = await params;
  if (!validPath(path)) notFound();
  const readmePath = path.join("/");
  const article = await getWriteupMarkdown(readmePath);
  if (article.status === "unavailable") return <Unavailable />;
  if (article.status !== "ready") notFound();

  const blocks = parsePublishedMarkdown(article.markdown);
  const headings = blocks.filter((block): block is Extract<MarkdownBlock, { type: "heading" }> => block.type === "heading" && block.depth <= 3);
  const minutes = Math.max(1, Math.ceil(article.markdown.trim().split(/\s+/).length / 220));

  return <div className="mx-auto max-w-6xl px-4 pb-20 pt-9 sm:px-8 sm:pt-14">
    <ReadingProgress target="writeup-body" />
    <Link href="/security#archive" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent"><ArrowLeft size={16} aria-hidden /> Danh sách write-up</Link>
    <article id="writeup-body" className="mt-5">
      <header className="max-w-3xl border-b border-line pb-8 sm:pb-10">
        <p className="font-mono text-xs uppercase tracking-[.13em] text-accent">GitHub · Đọc khoảng {minutes} phút</p>
        <h1 className="mt-4 text-balance font-display text-[clamp(2.2rem,8vw,4.6rem)] font-semibold leading-[1.09] tracking-[-.055em] [overflow-wrap:anywhere]">{article.title}</h1>
        <a href={githubReadmeHref(readmePath)} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm text-muted underline underline-offset-4">Mở README gốc trên GitHub <ArrowUpRight size={15} aria-hidden /></a>
      </header>
      <div className={"mt-7 grid min-w-0 items-start gap-6 " + (headings.length ? "lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12" : "")}>
        {headings.length > 0 && <nav aria-label="Trong bài này" className="glass rounded-2xl p-4 lg:sticky lg:top-24">
          <p className="font-mono text-xs font-semibold uppercase tracking-[.1em] text-accent">Trong bài này</p>
          <ol className="mt-2 max-h-[55dvh] space-y-1 overflow-auto text-sm">
            {headings.map((section) => <li key={section.id}><a href={"#" + section.id} className="flex min-h-11 items-center rounded-lg px-2 py-2 text-muted [overflow-wrap:anywhere] hover:bg-accent-soft hover:text-fg">{section.text}</a></li>)}
          </ol>
        </nav>}
        <div className="min-w-0 max-w-[68ch] leading-[1.8]">
          {blocks.map((block, i) => <ArticleBlock key={i} block={block} readmePath={readmePath} />)}
        </div>
      </div>
    </article>
  </div>;
}
