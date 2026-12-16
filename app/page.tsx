import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpenText, Broadcast, TerminalWindow, YoutubeLogo } from "@phosphor-icons/react/dist/ssr";
import { SpotlightCard } from "@/components/SpotlightCard";
import { SITE } from "@/lib/config";
import avatar from "../img/duy-lam.jpg";

const routes = [
  { href: "/security", Icon: TerminalWindow, title: "Security & Pwn", detail: "Ghi chép từ những bài mình đã giải và hồ sơ luyện tập.", mark: "~/security" },
  { href: "/channel", Icon: YoutubeLogo, title: SITE.youtube.name, detail: "Xem lịch stream và ghé kênh YouTube để học cùng mình.", mark: "~/channel" },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-8 sm:pb-24">
      <section className="home-hero" aria-labelledby="intro-title">
        <figure className="portrait-print">
          <Image src={avatar} alt={`Chân dung ${SITE.displayName}`} preload placeholder="blur"
            sizes="(min-width: 900px) 336px, (min-width: 768px) 35vw, 44vw"
            className="aspect-square h-auto w-full rounded-[inherit] object-cover" />
          <figcaption className="mt-3 flex items-center justify-between gap-2 px-1 font-mono text-xs">
            @{SITE.nickname}
            <svg width="54" height="15" viewBox="0 0 54 15" aria-hidden className="text-accent">
              <path d="M0 8h12l3-5 4 9 4-11 4 13 4-9 3 3h20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          </figcaption>
        </figure>
        <div className="min-w-0">
          <p className="flex items-center gap-3 font-mono text-xs font-medium uppercase tracking-[.16em] text-accent">
            <span aria-hidden className="h-px w-8 bg-current" />Xin chào, mình là
          </p>
          <h1 id="intro-title" className="my-4 font-display text-[clamp(3rem,16vw,5.5rem)] font-semibold leading-[1.08] tracking-[-.065em] md:text-[clamp(4.5rem,9vw,7.25rem)]">
            {SITE.displayName}<span aria-hidden className="text-accent">.</span>
          </h1>
          <p className="max-w-[45ch] text-base leading-relaxed text-muted sm:text-lg">
            Mình học An toàn thông tin và thích giải các bài Pwn. Mình cũng livestream để học cùng mọi người.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-semibold">
            <Link href="/security#archive" className="press inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-5 text-accent-contrast transition-colors hover:bg-fg hover:text-bg">
              Kho ghi chép <ArrowRight size={17} weight="bold" aria-hidden />
            </Link>
            <Link href="/channel#lich-stream" className="inline-flex min-h-12 items-center gap-2 hover:text-accent">
              <Broadcast size={20} weight="duotone" className="text-accent" aria-hidden /> Lịch stream
            </Link>
          </div>
        </div>
      </section>
      <section aria-label="Khám phá" className="grid gap-5 md:grid-cols-2">
        {routes.map(({ href, Icon, title, detail, mark }) => (
          <SpotlightCard key={href} href={href} className="route-tile block rounded-[1.5rem] p-6 sm:p-8">
            <div className="flex items-center gap-3 text-accent">
              <Icon size={28} weight="duotone" aria-hidden />
              <span className="font-mono text-xs">{mark}</span>
              <ArrowRight size={21} aria-hidden className="ml-auto -rotate-45 transition-transform group-hover:rotate-0 motion-reduce:transition-none" />
            </div>
            <h2 className="mt-6 text-balance font-display text-[clamp(1.5rem,3vw,2rem)] font-semibold leading-tight tracking-tight">{title}</h2>
            <p className="mt-2 max-w-[40ch] text-sm leading-relaxed text-muted sm:text-base">{detail}</p>
          </SpotlightCard>
        ))}
      </section>
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <Link href="/blog" className="press inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-card-strong px-4 text-sm font-semibold hover:text-accent"><BookOpenText size={18} aria-hidden /> Đọc blog <ArrowRight size={15} aria-hidden /></Link>
        <button type="button" data-dog-trigger className="press inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-card-strong px-4 font-mono text-xs font-medium text-muted transition-colors hover:text-accent">
          <Image src="/dachshund.svg" alt="" width={29} height={20} unoptimized /> Gọi chó lạp xưởng :3
        </button>
      </div>
    </div>
  );
}
