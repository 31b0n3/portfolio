import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { SpotlightCard } from "@/components/SpotlightCard";
import { notes, readingMinutes } from "@/lib/notes";
import { getPublicationIndex } from "@/lib/publication";
import { repositoryPosts } from "@/lib/repository-blog";

export const metadata: Metadata = {
  title: "Blog",
  description: "Ghi chú tổng hợp về học kỹ thuật, gỡ lỗi và dự án trên portfolio 31b0n3.",
};

export const revalidate = 300;

export default async function BlogPage() {
  const publication = await getPublicationIndex();
  const posts = repositoryPosts().filter((post) => !notes.some((note) => note.slug === post.slug));
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 sm:px-8">
      <header className="max-w-3xl py-12 sm:py-20">
        <p className="font-mono text-xs font-semibold uppercase tracking-[.18em] text-accent">31b0n3 / sổ tay</p>
        <h1 className="mt-4 font-display text-[clamp(3rem,13vw,6rem)] font-semibold leading-none tracking-[-.068em]">Ghi chép<span className="text-accent">.</span></h1>
        <p className="mt-5 max-w-[55ch] text-base leading-relaxed text-muted sm:text-lg">Bài viết tổng hợp về cách học, gỡ lỗi và những dự án nhỏ. Đọc trực tiếp ở đây, không cần rời portfolio.</p>
      </header>
      {posts.length > 0 && <section aria-labelledby="pwn-notes" className="mb-11">
        <p className="font-mono text-xs uppercase tracking-[.15em] text-accent">Sổ tay kỹ thuật</p>
        <h2 id="pwn-notes" className="mt-2 font-display text-3xl font-semibold tracking-tight">Ghi chú PWN</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {posts.map((post) => <li key={post.slug} className="min-w-0">
            <SpotlightCard href={"/blog/" + post.slug} className="flex h-full flex-col gap-3 rounded-3xl p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3"><h3 className="font-display text-xl font-semibold [overflow-wrap:anywhere]">{post.title}</h3><ArrowUpRight size={18} aria-hidden className="shrink-0 text-accent" /></div>
              {post.summary && <p className="text-sm leading-relaxed text-muted">{post.summary}</p>}
              <p className="mt-auto font-mono text-xs text-muted">{post.minutes} phút đọc</p>
            </SpotlightCard>
          </li>)}
        </ul>
      </section>}
      {publication.entries.length > 0 && (
        <section aria-labelledby="github-notes" className="mb-11">
          <p className="font-mono text-xs uppercase tracking-[.15em] text-accent">Đồng bộ từ GitHub</p>
          <h2 id="github-notes" className="mt-2 font-display text-3xl font-semibold tracking-tight">Bài đã xuất bản</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {publication.entries.map((entry) => (
              <li key={entry.slug} className="min-w-0">
                <SpotlightCard href={"/blog/github/" + entry.slug} className="flex h-full flex-col gap-3 rounded-3xl p-5 sm:p-6">
                  <div className="flex min-w-0 items-start justify-between gap-3">
                    <h3 className="font-display text-xl font-semibold tracking-tight [overflow-wrap:anywhere]">{entry.title}</h3>
                    <ArrowUpRight size={18} aria-hidden className="shrink-0 text-accent" />
                  </div>
                  <p className="text-sm leading-relaxed text-muted [overflow-wrap:anywhere]">{entry.summary}</p>
                </SpotlightCard>
              </li>
            ))}
          </ul>
        </section>
      )}
      {publication.status === "unavailable" && <p className="mb-5 text-sm text-muted">Tạm thời chưa tải được bài từ GitHub. Các ghi chép bên dưới vẫn đọc được.</p>}
      <h2 id="local-notes" className="mb-4 font-display text-2xl font-semibold tracking-tight">Ghi chép tổng hợp</h2>
      <ol className="grid gap-4 md:grid-cols-3" aria-labelledby="local-notes">
        {notes.map((note, index) => (
          <li key={note.slug} className="min-w-0">
            <SpotlightCard href={`/blog/${note.slug}`} className="flex h-full flex-col gap-4 rounded-3xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-accent">
                <span>{String(index + 1).padStart(2, "0")} / {note.tag}</span>
                <ArrowUpRight size={18} aria-hidden />
              </div>
              <h3 className="font-display text-2xl font-semibold leading-tight tracking-tight">{note.title}</h3>
              <p className="text-sm leading-relaxed text-muted">{note.summary}</p>
              <p className="mt-auto font-mono text-xs text-muted">Đọc khoảng {readingMinutes(note)} phút</p>
            </SpotlightCard>
          </li>
        ))}
      </ol>
      <Link href="/security#archive" className="mt-9 inline-flex min-h-11 items-center gap-2 font-medium text-accent underline underline-offset-4">
        Tra mục lục write-up trên GitHub <ArrowDownRight size={16} aria-hidden />
      </Link>
    </div>
  );
}
