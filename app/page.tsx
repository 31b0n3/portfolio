import Image from "next/image";
import {
  ArrowRight,
  TerminalWindow,
  YoutubeLogo,
  GithubLogo,
} from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/Reveal";
import { SpotlightCard } from "@/components/SpotlightCard";
import { SITE } from "@/lib/config";
import avatar from "../img/duy-lam.jpg";

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-8">
      <section className="flex min-h-[calc(100dvh-4rem)] items-center py-12 sm:py-20">
        <div className="grid w-full items-center gap-12 md:grid-cols-12">
          <div className="md:col-span-7">
            <Reveal>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted">
                An toàn thông tin · PWN · Học tập
              </p>
            </Reveal>
            <Reveal delay={90}>
              <h1 className="mt-5 font-display text-[clamp(2.25rem,11vw,3.75rem)] font-semibold leading-[1.05] tracking-tighter sm:text-6xl lg:text-7xl">
                Xin chào, mình là
                <br />
                Duy Lâm{" "}
                <span className="font-mono text-3xl font-medium text-accent sm:text-4xl">
                  /{SITE.nickname}
                </span>
              </h1>
            </Reveal>
            <Reveal delay={180}>
              <p className="mt-6 max-w-[52ch] leading-relaxed text-muted">
                Sinh viên An toàn thông tin đang luyện PWN — và kể lại hành
                trình học trên kênh YouTube của mình.
              </p>
            </Reveal>
            <Reveal delay={260}>
              <div className="scroll-cue mt-14 w-fit text-muted" aria-hidden>
                <ArrowRight size={22} className="-rotate-90" />
              </div>
            </Reveal>
          </div>

          <div className="md:col-span-5">
            <Reveal delay={220}>
              <figure className="relative mx-auto w-full max-w-[360px] lg:max-w-[400px]">
                <div
                  aria-hidden
                  className="absolute -inset-3 -rotate-2 rounded-[28px] bg-gradient-to-br from-accent-soft to-transparent"
                />
                <Image
                  src={avatar}
                  alt="Chân dung của Duy Lâm (31b0n3)"
                  placeholder="blur"
                  preload
                  className="relative aspect-square w-full rounded-[24px] object-cover shadow-[0_18px_44px_var(--shadow-tint)] ring-1 ring-line"
                />
                <figcaption className="glass absolute -bottom-5 left-5 flex flex-col rounded-xl px-4 py-2.5">
                  <span className="text-sm font-semibold leading-tight">
                    {SITE.displayName}
                  </span>
                  <span className="font-mono text-[11px] text-accent">
                    /{SITE.nickname}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>
      </section>

      <section aria-label="Hai thế giới" className="pb-28 pt-4">
        <div className="grid gap-6 md:grid-cols-12">
          <Reveal className="md:col-span-7">
            <SpotlightCard
              href="/security"
              className="flex h-full min-h-[280px] flex-col justify-between rounded-2xl p-6 sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="glass flex h-11 w-11 items-center justify-center rounded-xl text-accent">
                    <TerminalWindow size={22} weight="duotone" />
                  </span>
                  <code className="font-mono text-xs text-muted">~/security</code>
                </div>
                <h2 className="mt-6 font-display text-3xl font-semibold tracking-tight">
                  Thế giới Security
                </h2>
                <p className="mt-3 max-w-[46ch] leading-relaxed text-muted">
                  Hành trình học an toàn thông tin và binary exploitation — lộ
                  trình, công cụ, write-up.
                </p>
                <pre className="mt-6 hidden select-none font-mono text-[13px] leading-relaxed text-muted/80 sm:block" aria-hidden>
                  <span className="text-accent">$</span> whoami{"\n"}
                  {SITE.nickname} · pwn learner
                </pre>
              </div>
              <span className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-fg">
                Vào thế giới Security
                <ArrowRight
                  size={16}
                  weight="bold"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </span>
            </SpotlightCard>
          </Reveal>

          <Reveal delay={120} className="md:col-span-5">
            <SpotlightCard
              href="/channel"
              className="flex h-full min-h-[280px] flex-col justify-between rounded-2xl p-6 sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="glass flex h-11 w-11 items-center justify-center rounded-xl text-accent">
                    <YoutubeLogo size={24} weight="duotone" />
                  </span>
                  <code className="font-mono text-xs text-muted">
                    {SITE.youtube.handle}
                  </code>
                </div>
                <h2 className="mt-6 font-display text-3xl font-semibold tracking-tight">
                  Học căng chơi giỏi
                </h2>
                <p className="mt-3 max-w-[42ch] leading-relaxed text-muted">
                  Kênh học tập của mình — lịch stream, video và mọi nền tảng
                  social trong một trang.
                </p>
                <p className="mt-6 font-mono text-xs text-muted">
                  YouTube · TikTok · Facebook
                </p>
              </div>
              <span className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-fg">
                Ghé kênh học tập
                <ArrowRight
                  size={16}
                  weight="bold"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </span>
            </SpotlightCard>
          </Reveal>
        </div>

        <Reveal delay={200}>
          <p className="mt-10 flex items-center justify-center gap-2 text-center text-sm text-muted">
            <GithubLogo size={16} weight="duotone" />
            <a
              href={SITE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-line underline-offset-4 transition-colors hover:text-fg"
            >
              github.com/{SITE.nickname}
            </a>
          </p>
        </Reveal>
      </section>
    </div>
  );
}
