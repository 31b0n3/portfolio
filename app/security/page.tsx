import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  GithubLogo,
  TerminalWindow,
} from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/Reveal";
import { SpotlightCard } from "@/components/SpotlightCard";
import { SECURITY, SITE } from "@/lib/config";
import { archiveFallback, getWriteupCollections } from "@/lib/github";
import { ArchiveExplorer } from "@/components/ArchiveExplorer";

export const metadata: Metadata = {
  title: "Security",
  description:
    "Các write-up PWN và hành trình học An toàn thông tin của 31b0n3 trên GitHub.",
};

export default async function SecurityPage() {
  const collections = await getWriteupCollections();

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 sm:px-8">
      <section className="py-16 sm:py-24">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted">
            ~/{SITE.nickname}
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.25rem,10vw,3.75rem)] font-semibold tracking-tighter sm:text-6xl">
            Security & <span className="font-mono text-accent">PWN</span>
          </h1>
          <p className="mt-6 max-w-[60ch] leading-relaxed text-muted">
            Mình là sinh viên An toàn thông tin, tập trung vào binary
            exploitation. Đây là nơi các ghi chép và write-up mình viết
            trong quá trình luyện PWN.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/blog" className="press inline-flex min-h-11 items-center rounded-full bg-accent px-4 text-sm font-semibold text-accent-contrast">Đọc bài trên blog</Link>
            <a href="#archive" className="press inline-flex min-h-11 items-center rounded-full border border-line bg-card-strong px-4 text-sm font-semibold">Tra mục lục GitHub</a>
          </div>
        </Reveal>
      </section>

      <section id="archive" aria-labelledby="writeups-title" className="mt-2 scroll-mt-24">
        <Reveal>
          <div className="flex items-start gap-4">
            <span className="glass flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-accent">
              <TerminalWindow size={23} weight="duotone" />
            </span>
            <div>
              <h2
                id="writeups-title"
                className="font-display text-2xl font-semibold tracking-tight sm:text-3xl"
              >
                Write-ups trên GitHub
              </h2>
              <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-muted">
                Tìm theo tên bài hoặc bộ sưu tập. Mở từng mục để đọc README trực tiếp tại đây; bài mới trên GitHub sẽ tự đồng bộ sau vài phút.
              </p>
            </div>
          </div>
        </Reveal>

        {collections?.length === 0 ? (
          <p className="glass mt-8 rounded-3xl p-6 text-sm text-muted">Kho chưa có bài viết nào.</p>
        ) : (
          <ArchiveExplorer collections={collections ?? archiveFallback} />
        )}
      </section>

      <section aria-label="Liên kết hồ sơ" className="mt-16 grid gap-6 md:grid-cols-12">
        <Reveal className="md:col-span-7">
          <SpotlightCard
            href={SITE.writeup}
            external
            className="flex min-h-[190px] flex-col justify-between rounded-2xl bg-gradient-to-br from-accent-soft to-transparent p-6 sm:p-8"
          >
            <div className="flex items-start justify-between">
              <span className="glass flex h-11 w-11 items-center justify-center rounded-xl text-accent">
                <GithubLogo size={23} weight="duotone" />
              </span>
              <ArrowUpRight
                size={18}
                className="text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </div>
            <div className="mt-8">
              <p className="font-display text-2xl font-semibold tracking-tight">
                GitHub / write-up
              </p>
              <p className="mt-1 font-mono text-xs text-muted">
                github.com/{SITE.nickname}/write-up
              </p>
            </div>
          </SpotlightCard>
        </Reveal>

        <Reveal delay={100} className="md:col-span-5">
          <SpotlightCard
            href={SECURITY.pwnable.url}
            external
            className="flex min-h-[190px] flex-col justify-between rounded-2xl p-6 sm:p-8"
          >
            <div className="flex items-start justify-between">
              <span className="glass flex h-11 w-11 items-center justify-center rounded-xl font-mono text-sm font-semibold text-accent">
                pw
              </span>
              <ArrowUpRight
                size={18}
                className="text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </div>
            <div className="mt-8">
              <p className="font-display text-2xl font-semibold tracking-tight">
                Pwnable.tw
              </p>
              <p className="mt-1 font-mono text-xs text-muted">
                user / 39894
              </p>
            </div>
          </SpotlightCard>
        </Reveal>
      </section>
    </div>
  );
}
