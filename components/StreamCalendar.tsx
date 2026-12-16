"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarBlank, ArrowClockwise, WarningCircle } from "@phosphor-icons/react/dist/ssr";
import { CALENDAR } from "@/lib/config";
import { parseICS, upcomingEvents, type CalEvent } from "@/lib/ics";

type Status = "loading" | "ready" | "error";

function fmtTime(d: Date) {
  return new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: CALENDAR.timezone,
  }).format(d);
}

function calendarDate(d: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "2-digit",
    timeZone: CALENDAR.timezone,
    year: "numeric",
  }).formatToParts(d);
  return {
    day: Number(parts.find((part) => part.type === "day")?.value),
    month: Number(parts.find((part) => part.type === "month")?.value),
    year: Number(parts.find((part) => part.type === "year")?.value),
  };
}

function fmtDayMonth(d: Date) {
  const { day, month } = calendarDate(d);
  return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}`;
}

function fmtWeekday(d: Date) {
  const s = new Intl.DateTimeFormat("vi-VN", {
    timeZone: CALENDAR.timezone,
    weekday: "long",
  }).format(d);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function dayBadge(d: Date, today: Date) {
  const a = calendarDate(d);
  const b = calendarDate(today);
  const eventDay = Date.UTC(a.year, a.month - 1, a.day);
  const todayDay = Date.UTC(b.year, b.month - 1, b.day);
  const diff = Math.round((eventDay - todayDay) / 86400000);
  if (diff === 0) return "Hôm nay";
  if (diff === 1) return "Mai";
  return null;
}

function calendarDayKey(d: Date) {
  const { day, month, year } = calendarDate(d);
  return `${year}-${month}-${day}`;
}

function isPlainLive(title: string) {
  return title.trim().toLowerCase() === "live";
}

export type InitialCalendarEvent = {
  uid: string;
  title: string;
  start: string;
  end: string | null;
  allDay: boolean;
};

function reviveEvents(initialEvents: InitialCalendarEvent[] | undefined) {
  return (
    initialEvents?.map((event) => ({
      uid: event.uid,
      title: event.title,
      description: "",
      start: new Date(event.start),
      end: event.end ? new Date(event.end) : null,
      allDay: event.allDay,
    })) ?? []
  );
}

export function StreamCalendar({
  initialEvents,
}: {
  initialEvents?: InitialCalendarEvent[];
}) {
  const [status, setStatus] = useState<Status>(
    initialEvents ? "ready" : "loading"
  );
  const [events, setEvents] = useState<CalEvent[]>(() =>
    reviveEvents(initialEvents)
  );
  const [tick, setTick] = useState(0);
  const [clock, setClock] = useState<Date | null>(null);
  useEffect(() => {
    const sync = () => setClock(new Date());
    sync();
    const timer = window.setInterval(sync, 30000);
    document.addEventListener('visibilitychange', sync);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', sync); };
  }, []);

  const hasId = CALENDAR.googleCalendarId.trim().length > 0;

  const load = useCallback(async () => {
    if (!hasId) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/calendar", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      const now = new Date();
      const horizon = new Date(now);
      horizon.setDate(horizon.getDate() + 42);
      setEvents(upcomingEvents(parseICS(text), now, horizon, 12));
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [hasId]);

  useEffect(() => {
    if (initialEvents) return;
    load();
  }, [initialEvents, load, tick]);

  if (!hasId) {
    return (
      <div className="rounded-2xl border border-dashed border-line px-8 py-12 text-center">
        <p className="font-display text-lg font-semibold tracking-tight">
          Lịch stream sắp hoạt động
        </p>
        <p className="mx-auto mt-3 max-w-[52ch] text-sm leading-relaxed text-muted">
          Mình đang kết nối lịch từ Google Calendar. Khi có lịch cố định, các
          buổi học và stream sẽ tự động hiện tại đây.
        </p>
      </div>
    );
  }

  if (status === "loading") {
    return (
      <ul className="space-y-3" aria-busy="true" aria-label="Đang tải lịch">
        {[0, 1, 2].map((i) => (
          <li
            key={i}
            className="glass motion-safe:animate-pulse rounded-2xl p-5"
          >
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-xl bg-line" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-1/3 rounded-full bg-line" />
                <div className="h-3 w-2/3 rounded-full bg-line" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    );
  }

  if (status === "error") {
    return (
      <div className="glass flex flex-col items-center gap-4 rounded-2xl px-8 py-12 text-center">
        <WarningCircle size={28} weight="duotone" className="text-accent" />
        <p role="alert" className="text-sm leading-relaxed text-muted">
          Chưa tải được lịch phát trực tiếp. Bạn có thể thử lại sau ít phút.
        </p>
        <button
          type="button"
          onClick={() => setTick((t) => t + 1)}
          className="press inline-flex items-center gap-2 rounded-full border border-line bg-card-strong px-4 py-2 text-xs font-semibold"
        >
          <ArrowClockwise size={14} weight="bold" />
          Thử lại
        </button>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line px-8 py-12 text-center">
        <p className="font-display text-lg font-semibold tracking-tight">
          Chưa có buổi nào trong ~6 tuần tới
        </p>
        <p className="mt-3 text-sm text-muted">
          Lịch trống — mình sẽ thêm sự kiện trên Google Calendar sớm.
        </p>
      </div>
    );
  }

  const byDay = new Map<string, CalEvent[]>();
  for (const ev of events) {
    const key = calendarDayKey(ev.start);
    const list = byDay.get(key);
    if (list) list.push(ev);
    else byDay.set(key, [ev]);
  }

  return (
    <div>
      <ul className="space-y-2.5">
        {[...byDay.entries()].map(([key, evs]) => {
          const day = evs[0].start;
          const badge = clock && dayBadge(day, clock);
          return (
            <li key={key} className="glass rounded-2xl px-5 py-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-semibold tracking-tight">
                    {fmtDayMonth(day)}
                  </span>
                  <span className="text-xs text-muted">{fmtWeekday(day)}</span>
                  {badge && (
                    <span className="rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-accent">
                      {badge}
                    </span>
                  )}
                </div>
                <ul className="flex flex-wrap gap-2">
                  {evs.map((ev) => {
                    const now = clock;
                    const ongoing =
                      now !== null && ev.start <= now &&
                      now.getTime() < (ev.end?.getTime() ?? ev.start.getTime() + 3600000) &&
                      !ev.allDay;
                    return (
                      <li
                        key={`${ev.uid}-${ev.start.toISOString()}`}
                        className={`flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs ${
                          ongoing
                            ? "border-accent/40 bg-accent-soft font-semibold text-accent"
                            : "border-line bg-card-strong"
                        }`}
                        title={ev.title}
                      >
                        {ongoing && (
                          <span className="motion-safe:animate-pulse h-1.5 w-1.5 rounded-full bg-accent" />
                        )}
                        {ev.allDay
                          ? "Cả ngày"
                          : `${fmtTime(ev.start)}${ev.end ? `–${fmtTime(ev.end)}` : ""}`}
                      </li>
                    );
                  })}
                </ul>
              </div>
              {evs.some((ev) => !isPlainLive(ev.title)) && (
                <p className="mt-2.5 border-t border-line pt-2.5 text-xs leading-relaxed text-muted">
                  {evs
                    .filter((ev) => !isPlainLive(ev.title))
                    .map((ev) => ev.title)
                    .join(" · ")}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-4 flex items-center gap-2 text-xs text-muted">
        <CalendarBlank size={13} weight="duotone" />
        Đồng bộ tự động từ Google Calendar · {CALENDAR.timezoneLabel}
      </p>
    </div>
  );
}
