import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { ReadingProgress } from "@/components/ReadingProgress";
import { ArticleBlock } from "@/components/BlogMarkdown";
import { repositoryPost, repositoryImageUrl } from "@/lib/repository-blog";

export function RepositoryArticle({ post }: { post: NonNullable<ReturnType<typeof repositoryPost>> }) {
  const headings = post.blocks.filter((block) => block.type === "heading" && block.depth <= 3);
  return <div className="mx-auto max-w-6xl px-4 pb-20 pt-9 sm:px-8 sm:pt-14">
    <ReadingProgress target="note-body" />
    <Link href="/blog" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent"><ArrowLeft size={16} aria-hidden /> Tất cả ghi chép</Link>
    <article id="note-body" className="mt-5">
      <header className="max-w-3xl border-b border-line pb-8 sm:pb-10">
        <p className="font-mono text-xs uppercase tracking-[.13em] text-muted">Ghi chú PWN · {post.minutes} phút đọc</p>
        <h1 className="mt-4 text-balance font-display text-[clamp(2.2rem,8vw,4.6rem)] font-semibold leading-[1.09] tracking-[-.055em] [overflow-wrap:anywhere]">{post.title}</h1>
        {post.summary && <p className="mt-5 max-w-[58ch] leading-relaxed text-muted">{post.summary}</p>}
      </header>
      <div className={"mt-7 grid min-w-0 items-start gap-6 " + (headings.length ? "lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12" : "")}>
        {headings.length > 0 && <nav aria-label="Trong bài này" className="glass rounded-2xl p-4 lg:sticky lg:top-24">
          <p className="font-mono text-xs font-semibold uppercase tracking-[.1em] text-accent">Trong bài này</p>
          <ol className="mt-2 max-h-[55dvh] space-y-1 overflow-auto text-sm">
            {headings.map((heading) => heading.type === "heading" && <li key={heading.id}><a href={"#" + heading.id} className="flex min-h-11 items-center rounded-lg px-2 py-2 text-muted [overflow-wrap:anywhere] hover:bg-accent-soft hover:text-fg">{heading.text}</a></li>)}
          </ol>
        </nav>}
        <div className="min-w-0 max-w-[68ch] leading-[1.8]">
          {post.blocks.map((block, i) => <ArticleBlock key={i} block={block} externalLinks resolveImage={(path) => repositoryImageUrl(post.slug, path)} />)}
        </div>
      </div>
    </article>
  </div>;
}
