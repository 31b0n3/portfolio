import type { Metadata } from "next";
import {
  ArrowUpRight,
  FolderOpen,
  GithubLogo,
  TerminalWindow,
} from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/Reveal";
import { SpotlightCard } from "@/components/SpotlightCard";
import { SECURITY, SITE } from "@/lib/config";
import { getWriteupCollections } from "@/lib/github";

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
            exploitation. Đây là nơi gom các ghi chép và write-up mình viết
            trong quá trình luyện PWN.
          </p>
        </Reveal>
      </section>

      <section aria-labelledby="writeups-title" className="mt-2">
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
                Các ghi chép được lấy trực tiếp từ những thư mục có README trong
                repo của mình. Khi thêm bài mới trên GitHub, danh sách sẽ tự cập
                nhật.
              </p>
            </div>
          </div>
        </Reveal>

        {collections && collections.length > 0 ? (
          <Reveal delay={100} className="mt-8">
            <ul className="divide-y divide-line border-y border-line">
              {collections.map((collection, index) => {
                const visibleEntries = collection.entries.slice(0, 4);
                const remaining = collection.total - visibleEntries.length;
                return (
                  <li key={collection.id} className="py-6 sm:py-7">
                    <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
                      <div className="flex gap-4">
                        <span className="pt-1 font-mono text-xs text-accent">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0">
                          <a
                            href={collection.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-center gap-2 font-display text-xl font-semibold tracking-tight transition-colors hover:text-accent"
                          >
                            {collection.title}
                            <ArrowUpRight
                              size={17}
                              className="text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            />
                            </a>
                            <p className="mt-1 break-all font-mono text-[11px] text-muted">
                            {collection.path}
                          </p>
                          <ul className="mt-4 flex flex-wrap gap-2">
                            {visibleEntries.map((entry) => (
                              <li key={entry.path}>
                                <a
                                  href={entry.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-line bg-card-strong px-3 py-1.5 font-mono text-[11px] text-muted transition-colors hover:border-accent/40 hover:text-fg"
                                >
                                  <FolderOpen size={12} weight="duotone" />
                                  <span className="min-w-0 break-words">
                                    {entry.title}
                                  </span>
                                </a>
                              </li>
                            ))}
                            {remaining > 0 && (
                              <li>
                                <a
                                  href={collection.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex rounded-full border border-dashed border-line px-3 py-1.5 font-mono text-[11px] text-muted transition-colors hover:border-accent/40 hover:text-fg"
                                >
                                  +{remaining} bài khác
                                </a>
                              </li>
                            )}
                          </ul>
                        </div>
                      </div>
                      <span className="pl-8 font-mono text-xs text-muted sm:pt-1 sm:pl-0">
                        {collection.total} {collection.total === 1 ? "write-up" : "write-ups"}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        ) : (
          <Reveal delay={100} className="mt-8">
            <div className="rounded-2xl border border-dashed border-line px-8 py-12 text-center">
              <p className="font-display text-lg font-semibold tracking-tight">
                Mở repository để xem write-up
              </p>
              <p className="mt-2 text-sm text-muted">
                GitHub đang tạm thời không trả về cấu trúc thư mục.
              </p>
              <a
                href={SITE.writeup}
                target="_blank"
                rel="noopener noreferrer"
                className="press mt-5 inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-accent-contrast"
              >
                Mở write-up repo
                <ArrowUpRight size={14} weight="bold" />
              </a>
            </div>
          </Reveal>
        )}

        <Reveal delay={140}>
          <a
            href={SITE.writeup}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-5 inline-flex items-center gap-2 font-mono text-xs text-muted underline decoration-line underline-offset-4 transition-colors hover:text-fg"
          >
            Xem toàn bộ repository trên GitHub
            <ArrowUpRight
              size={14}
              className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </Reveal>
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
