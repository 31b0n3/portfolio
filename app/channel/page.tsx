import type { Metadata } from "next";
import {
  YoutubeLogo,
  TiktokLogo,
  FacebookLogo,
  ArrowUpRight,
  Broadcast,
} from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/Reveal";
import {
  StreamCalendar,
  type InitialCalendarEvent,
} from "@/components/StreamCalendar";
import { CopyButton } from "@/components/CopyButton";
import { SpotlightCard } from "@/components/SpotlightCard";
import { CALENDAR, SITE } from "@/lib/config";
import { parseICS, upcomingEvents } from "@/lib/ics";

export const metadata: Metadata = {
  title: "Học căng chơi giỏi",
  description:
    "Kênh học tập của Duy Lâm — video, lịch stream tự động từ Google Calendar và mọi nền tảng social.",
};

export const revalidate = 300;

async function getInitialCalendarEvents(): Promise<
  InitialCalendarEvent[] | undefined
> {
  const id = CALENDAR.googleCalendarId.trim();
  if (!id) return undefined;

  try {
    const response = await fetch(
      `https://calendar.google.com/calendar/ical/${encodeURIComponent(id)}/public/basic.ics`,
      { next: { revalidate: 300 }, redirect: "follow" }
    );
    if (!response.ok) return undefined;

    const now = new Date();
    const horizon = new Date(now);
    horizon.setDate(horizon.getDate() + 42);

    return upcomingEvents(parseICS(await response.text()), now, horizon, 12).map(
      (event) => ({
        uid: event.uid,
        title: event.title,
        start: event.start.toISOString(),
        end: event.end?.toISOString() ?? null,
        allDay: event.allDay,
      })
    );
  } catch {
    return undefined;
  }
}

export default async function ChannelPage() {
  const initialEvents = await getInitialCalendarEvents();

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 sm:px-8">
      <section className="py-16 sm:py-24">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted">
            {SITE.youtube.handle}
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.25rem,10vw,3.75rem)] font-semibold tracking-tighter sm:text-6xl">
            Học căng
            <br />
            chơi <span className="text-accent">giỏi</span>
          </h1>
          <p className="mt-6 max-w-[58ch] leading-relaxed text-muted">
            Kênh YouTube học tập của mình — nơi mình vừa học vừa chia sẻ: từ an
            toàn thông tin tới những môn đang ôn. Học nghiêm túc, chơi hết mình.
          </p>
          <a
            href={SITE.youtube.url}
            target="_blank"
            rel="noopener noreferrer"
            className="press mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast"
          >
            <YoutubeLogo size={18} weight="fill" />
            Xem trên YouTube
          </a>
        </Reveal>
      </section>

      <section aria-label="Nền tảng" className="grid gap-6 md:grid-cols-5">
        <Reveal className="md:col-span-3">
          <SpotlightCard
            href={SITE.youtube.url}
            external
            className="flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8"
          >
            <div className="flex items-start justify-between">
              <span className="glass flex h-11 w-11 items-center justify-center rounded-xl text-accent">
                <YoutubeLogo size={24} weight="duotone" />
              </span>
              <ArrowUpRight
                size={18}
                className="text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </div>
            <div className="mt-8">
              <h2 className="font-display text-2xl font-semibold tracking-tight">
                {SITE.youtube.name}
              </h2>
              <p className="mt-2 max-w-[44ch] text-sm leading-relaxed text-muted">
                Video bài giảng, hành trình học và kỷ yếu — đăng đều đặn trên
                YouTube.
              </p>
            </div>
          </SpotlightCard>
        </Reveal>

        <Reveal delay={110} className="md:col-span-2">
          <SpotlightCard
            href={SITE.tiktok.url}
            external
            className="flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8"
          >
            <div className="flex items-start justify-between">
              <span className="glass flex h-11 w-11 items-center justify-center rounded-xl text-accent">
                <TiktokLogo size={24} weight="duotone" />
              </span>
              <ArrowUpRight
                size={18}
                className="text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </div>
            <div className="mt-8">
              <h2 className="font-display text-2xl font-semibold tracking-tight">
                TikTok
              </h2>
              <p className="mt-2 font-mono text-xs text-muted">
                {SITE.tiktok.handle}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Đoản clip ngắn — mẹo học, khoảnh khắc vui.
              </p>
            </div>
          </SpotlightCard>
        </Reveal>

        <Reveal delay={180} className="md:col-span-5">
          <SpotlightCard
            href={SITE.facebook.url}
            external
            className="flex items-center justify-between gap-4 rounded-2xl p-6 sm:gap-6 sm:p-7"
          >
            <div className="flex min-w-0 items-center gap-4">
              <span className="glass flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-accent">
                <FacebookLogo size={24} weight="duotone" />
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-xl font-semibold tracking-tight">
                  Facebook
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  Kết nối và cập nhật nhanh ngoài video.
                </p>
              </div>
            </div>
            <ArrowUpRight
              size={18}
              className="shrink-0 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </SpotlightCard>
        </Reveal>
      </section>

      <section aria-label="Lịch stream" className="mt-16">
        <Reveal>
          <div className="mb-8 flex items-center gap-3">
            <span className="glass flex h-10 w-10 items-center justify-center rounded-xl text-accent">
              <Broadcast size={20} weight="duotone" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight">
                Lịch stream
              </h2>
              <p className="text-sm text-muted">
                Tự đồng bộ từ Google Calendar của mình.
              </p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={100}>
          <StreamCalendar initialEvents={initialEvents} />
        </Reveal>
      </section>

      <section aria-label="Ủng hộ kênh" className="mt-16">
        <Reveal>
          <div className="glass grid gap-8 rounded-2xl p-6 sm:p-8 md:grid-cols-[auto_1fr] md:items-center md:gap-12">
            <figure className="mx-auto w-full max-w-[210px]">
              <img
                src="/qr-ung-ho.svg"
                alt="Mã QR chuyển khoản MB Bank — TRAN DUY LAM"
                width={210}
                height={210}
                className="w-full rounded-xl"
              />
              <figcaption className="mt-3 text-center text-xs text-muted">
                Quét để mời mình một ly cà phê
              </figcaption>
            </figure>
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight">
                ☕ Ủng Hộ / Support
              </h2>
              <p className="mt-3 max-w-[48ch] text-sm leading-relaxed text-muted">
                Nếu bạn yêu thích kênh, có thể mời mình một ly cà phê qua QR
                Code ở bên, hoặc:
              </p>
              <dl className="mt-6 max-w-md space-y-3 text-sm">
                <div className="flex flex-col items-start gap-1 rounded-xl border border-line bg-card-strong px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <dt className="text-muted">🏦 Bank</dt>
                  <dd className="flex max-w-full min-w-0 items-center gap-2 font-mono font-semibold">
                    <span className="min-w-0 break-all">MBBANK - 3001666888999</span>
                    <CopyButton value="3001666888999" />
                  </dd>
                </div>
                <div className="flex flex-col items-start gap-1 rounded-xl border border-line bg-card-strong px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <dt className="text-muted">👤 Chủ TK</dt>
                  <dd className="max-w-full break-all font-mono font-semibold">TRAN DUY LAM</dd>
                </div>
              </dl>
            </div>
          </div>
        </Reveal>
      </section>

      <section aria-label="Giới thiệu" className="mt-16">
        <Reveal>
          <div className="max-w-[62ch]">
            <h2 className="font-display text-xl font-semibold tracking-tight">
              Vì sao có kênh này?
            </h2>
            <p className="mt-4 leading-relaxed text-muted">
              Mình tin rằng cách giữ kiến thức lâu nhất là dạy lại cho người
              khác. “Học căng chơi giỏi” là nhật ký học tập công khai — mình học
              trước, chưng cất lại thành video dễ hiểu, rồi cùng nhau tiến bộ.
              Căng thì học, chơi thì cũng căng.
            </p>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
