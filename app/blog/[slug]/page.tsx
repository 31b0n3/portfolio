import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { ReadingProgress } from "@/components/ReadingProgress";
import { notes, readingMinutes } from "@/lib/notes";
import { repositoryPost, repositoryPosts } from "@/lib/repository-blog";
import { RepositoryArticle } from "@/components/RepositoryArticle";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return [...new Set([...notes.map((note) => note.slug), ...repositoryPosts().map((post) => post.slug)])].map((slug) => ({ slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const note = notes.find((item) => item.slug === slug) ?? repositoryPost(slug);
  return note ? { title: note.title, description: note.summary } : {};
}

export default async function NotePage({ params }: Props) {
  const { slug } = await params;
  const note = notes.find((item) => item.slug === slug);
  if (!note) {
    const post = repositoryPost(slug);
    if (!post) notFound();
    return <RepositoryArticle post={post} />;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-9 sm:px-8 sm:pt-14">
      <ReadingProgress target="note-body" />
      <Link href="/blog" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent">
        <ArrowLeft size={16} aria-hidden /> Tất cả ghi chép
      </Link>
      <article id="note-body" className="mt-5">
        <header className="max-w-3xl border-b border-line pb-8 sm:pb-10">
          <p className="font-mono text-xs font-medium uppercase tracking-[.13em] text-muted">{note.tag} · Đọc khoảng {readingMinutes(note)} phút</p>
          <h1 className="mt-4 text-balance font-display text-[clamp(2.2rem,8vw,4.6rem)] font-semibold leading-[1.09] tracking-[-.055em]">{note.title}</h1>
          <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-muted sm:text-lg">{note.summary}</p>
        </header>
        <div className="mt-7 grid items-start gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12">
          <nav aria-label="Trong bài này" className="glass rounded-2xl p-4 lg:sticky lg:top-24">
            <p className="font-mono text-xs font-semibold uppercase tracking-[.1em] text-accent">Trong bài này</p>
            <ol className="mt-2 space-y-1 text-sm leading-snug">
              {note.sections.map((section, index) => (
                <li key={section.id}><a href={`#${section.id}`} className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-muted hover:bg-accent-soft hover:text-fg"><span aria-hidden className="font-mono text-xs text-accent">0{index + 1}</span>{section.title}</a></li>
              ))}
            </ol>
          </nav>
          <div className="max-w-[68ch] leading-[1.8]">
            <aside className="rounded-2xl border border-line bg-accent-soft p-5 text-fg">
              <p className="font-mono text-xs font-semibold uppercase tracking-[.1em] text-accent">Điều đáng nhớ</p>
              <p className="mt-1 font-medium">{note.takeaway}</p>
            </aside>
            {note.sections.map((section) => (
              <section key={section.id} aria-labelledby={section.id} className="mt-8 sm:mt-10">
                <h2 id={section.id} className="scroll-mt-24 font-display text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{section.title}</h2>
                {section.body.map((paragraph) => <p key={paragraph} className="mt-3 text-muted">{paragraph}</p>)}
                {section.points && <ul className="mt-4 list-disc space-y-2 pl-5 text-muted marker:text-accent">{section.points.map((point) => <li key={point}>{point}</li>)}</ul>}
              </section>
            ))}
          </div>
        </div>
      </article>
      <section aria-labelledby="related-notes" className="mt-14 border-t border-line pt-7">
        <h2 id="related-notes" className="font-display text-2xl font-semibold tracking-tight">Đọc tiếp</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {notes.filter((other) => other.slug !== note.slug).map((other) => (
            <li key={other.slug}><Link href={`/blog/${other.slug}`} className="glass flex min-h-14 items-center justify-between gap-3 rounded-2xl px-4 py-3 font-medium hover:text-accent">{other.title}<ArrowUpRight className="shrink-0" size={16} aria-hidden /></Link></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
