import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { ReadingProgress } from "@/components/ReadingProgress";
import { getPublicationIndex, getPublishedMarkdown, publicationImage, validPublicationSlug } from "@/lib/publication";
import { parsePublishedMarkdown, type MarkdownBlock } from "@/lib/publication-markdown";
import { ArticleBlock } from "@/components/BlogMarkdown";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 300;
export function generateStaticParams() { return []; }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!validPublicationSlug(slug)) return {};
  const index = await getPublicationIndex();
  const entry = index.entries.find((item) => item.slug === slug);
  return entry ? { title: entry.title, description: entry.summary } : {};
}

function Unavailable() {
  return <section className="mx-auto max-w-3xl px-4 py-16 sm:px-8">
    <h1 className="font-display text-3xl font-semibold">Chưa tải được bài từ GitHub</h1>
    <p className="mt-3 text-muted">Bạn có thể thử lại sau hoặc đọc các ghi chú có sẵn trên blog.</p>
    <Link href="/blog" className="mt-5 inline-flex min-h-11 items-center text-accent underline underline-offset-4">Về blog</Link>
  </section>;
}

export default async function PublicationPage({ params }: Props) {
  const { slug } = await params;
  if (!validPublicationSlug(slug)) notFound();
  const index = await getPublicationIndex();
  if (index.status === "unavailable") return <Unavailable />;
  const entry = index.entries.find((item) => item.slug === slug);
  if (!entry) notFound();
  const result = await getPublishedMarkdown(index, slug);
  if (result.status === "unavailable") return <Unavailable />;
  if (result.status !== "ready") notFound();
  const blocks = parsePublishedMarkdown(result.markdown);
  const headings = blocks.filter((block): block is Extract<MarkdownBlock, { type: "heading" }> => block.type === "heading" && block.depth <= 3);
  const time = Math.max(1, Math.ceil(result.markdown.trim().split(/\s+/).length / 220));

  return <div className="mx-auto max-w-6xl px-4 pb-20 pt-9 sm:px-8 sm:pt-14">
    <ReadingProgress target="note-body" />
    <Link href="/blog" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent"><ArrowLeft size={16} aria-hidden /> Tất cả ghi chép</Link>
    <article id="note-body" className="mt-5">
      <header className="max-w-3xl border-b border-line pb-8 sm:pb-10">
        <p className="font-mono text-xs uppercase tracking-[.13em] text-accent">Từ GitHub · Đọc khoảng {time} phút</p>
        <h1 className="mt-4 text-balance font-display text-[clamp(2.2rem,8vw,4.6rem)] font-semibold leading-[1.09] tracking-[-.055em] [overflow-wrap:anywhere]">{entry.title}</h1>
        <p className="mt-5 max-w-[58ch] leading-relaxed text-muted sm:text-lg">{entry.summary}</p>
      </header>
      <div className={"mt-7 grid min-w-0 items-start gap-6 " + (headings.length ? "lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12" : "")}>
        {headings.length > 0 && <nav aria-label="Trong bài này" className="glass rounded-2xl p-4 lg:sticky lg:top-24">
          <p className="font-mono text-xs font-semibold uppercase tracking-[.1em] text-accent">Trong bài này</p>
          <ol className="mt-2 max-h-[55dvh] space-y-1 overflow-auto text-sm">
            {headings.map((section) => <li key={section.id}><a href={"#" + section.id} className="flex min-h-11 items-center rounded-lg px-2 py-2 text-muted [overflow-wrap:anywhere] hover:bg-accent-soft hover:text-fg">{section.text}</a></li>)}
          </ol>
        </nav>}
        <div className="min-w-0 max-w-[68ch] leading-[1.8]">
          {blocks.map((block, i) => <ArticleBlock key={i} block={block} resolveImage={(path) => publicationImage(result.sha, slug, path)} />)}
        </div>
      </div>
    </article>
  </div>;
}
