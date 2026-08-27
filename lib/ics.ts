export interface RawEvent {
  uid: string;
  summary: string;
  description: string;
  location: string;
  start: Date;
  end: Date | null;
  allDay: boolean;
  rrule: string | null;
}

export interface CalEvent {
  uid: string;
  title: string;
  description: string;
  start: Date;
  end: Date | null;
  allDay: boolean;
}

function unfold(text: string): string[] {
  const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  const out: string[] = [];
  for (const line of lines) {
    if ((line.startsWith(" ") || line.startsWith("\t")) && out.length > 0) {
      out[out.length - 1] += line.slice(1);
    } else {
      out.push(line);
    }
  }
  return out;
}

function unescapeText(value: string): string {
  return value
    .replace(/\\n/gi, "\n")
    .replace(/\\,/g, ",")
    .replace(/\\;/g, ";")
    .replace(/\\\\/g, "\\");
}

function cleanDescription(value: string): string {
  return unescapeText(value)
    .split("\n")
    .filter(
      (line) =>
        !/meet\.google\.com/i.test(line) &&
        !/support\.google\.com/i.test(line) &&
        !/tham gia qua google meet/i.test(line) &&
        !/t\u00ecm hi\u1ec3u th\u00eam v\u1ec1 meet/i.test(line)
    )
    .join("\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

interface PropLine {
  name: string;
  params: Record<string, string>;
  value: string;
}

function parseProp(line: string): PropLine | null {
  const colon = line.indexOf(":");
  if (colon === -1) return null;
  const left = line.slice(0, colon);
  const value = line.slice(colon + 1);
  const segs = left.split(";");
  const name = (segs[0] ?? "").toUpperCase();
  const params: Record<string, string> = {};
  for (const seg of segs.slice(1)) {
    const eq = seg.indexOf("=");
    if (eq !== -1) params[seg.slice(0, eq).toUpperCase()] = seg.slice(eq + 1);
  }
  return { name, params, value };
}

function parseDate(
  value: string,
  params: Record<string, string>
): { date: Date; allDay: boolean } | null {
  const v = value.trim();
  const isAllDay =
    params["VALUE"] === "DATE" || /^\d{8}$/.test(v) || !v.includes("T");
  const digits = v.replace(/[Zz]/, "").slice(0, isAllDay ? 8 : 15);
  const y = Number(digits.slice(0, 4));
  const mo = Number(digits.slice(4, 6));
  const d = Number(digits.slice(6, 8));
  if (!y || !mo || !d || Number.isNaN(y + mo + d)) return null;
  let date: Date;
  if (isAllDay) {
    date = new Date(y, mo - 1, d);
  } else {
    const h = Number(digits.slice(9, 11)) || 0;
    const mi = Number(digits.slice(11, 13)) || 0;
    const s = Number(digits.slice(13, 15)) || 0;
    if (/[Zz]$/.test(v)) {
      date = new Date(Date.UTC(y, mo - 1, d, h, mi, s));
    } else if (params["TZID"]?.toUpperCase() === "ASIA/HO_CHI_MINH") {
      date = new Date(Date.UTC(y, mo - 1, d, h, mi, s) - 7 * 3600000);
    } else {
      date = new Date(y, mo - 1, d, h, mi, s);
    }
  }
  return { date, allDay: isAllDay };
}

const WEEKDAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

function expandRRule(raw: RawEvent, from: Date, to: Date): Date[] {
  if (!raw.rrule) return [raw.start];
  const parts: Record<string, string> = {};
  for (const seg of raw.rrule.split(";")) {
    const eq = seg.indexOf("=");
    if (eq !== -1) parts[seg.slice(0, eq).toUpperCase()] = seg.slice(eq + 1);
  }
  const freq = (parts["FREQ"] ?? "").toUpperCase();
  if (freq !== "DAILY" && freq !== "WEEKLY") return [raw.start];
  const interval = Math.max(1, Number(parts["INTERVAL"]) || 1);
  const count = parts["COUNT"] ? Number(parts["COUNT"]) : null;
  const until = parts["UNTIL"]
    ? parseDate(parts["UNTIL"], {})?.date ?? null
    : null;
  const byDay = parts["BYDAY"]
    ? parts["BYDAY"].split(",").map((d) => d.trim().toUpperCase())
    : null;

  const durationMs = raw.end ? raw.end.getTime() - raw.start.getTime() : 0;
  const occurrences: Date[] = [];
  const cursor = new Date(raw.start);
  cursor.setHours(0, 0, 0, 0);
  const startDay = new Date(raw.start);
  startDay.setHours(0, 0, 0, 0);

  for (let i = 0; i < 400 && cursor <= to; i++) {
    const weekday = WEEKDAYS[cursor.getDay()];
    const daysFromStart = Math.round(
      (cursor.getTime() - startDay.getTime()) / 86400000
    );
    let hit = false;
    if (freq === "DAILY") {
      hit = daysFromStart >= 0 && daysFromStart % interval === 0;
    } else {
      const weeks = Math.floor(daysFromStart / 7);
      hit =
        daysFromStart >= 0 &&
        weeks % interval === 0 &&
        (!byDay || byDay.includes(weekday));
    }
    if (hit && until && new Date(cursor) > until) break;
    if (hit && cursor <= to) {
      const occ = new Date(raw.start);
      occ.setDate(occ.getDate() + daysFromStart);
      occurrences.push(occ);
      if (count !== null && occurrences.length >= count) break;
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return occurrences.length > 0 ? occurrences : [raw.start];
}

export function parseICS(text: string): RawEvent[] {
  const events: RawEvent[] = [];
  let current: Partial<RawEvent> & { dtstart?: Date; allDay?: boolean } = {};
  const lines = unfold(text);

  const flush = () => {
    if (current.dtstart && current.summary) {
      events.push({
        uid: current.uid ?? String(events.length),
        summary: current.summary,
        description: current.description ?? "",
        location: current.location ?? "",
        start: current.dtstart,
        end: current.end ?? null,
        allDay: current.allDay ?? false,
        rrule: current.rrule ?? null,
      });
    }
    current = {};
  };

  for (const line of lines) {
    const prop = parseProp(line);
    if (!prop) continue;
    switch (prop.name) {
      case "BEGIN":
        if (prop.value.trim().toUpperCase() === "VEVENT") current = {};
        break;
      case "END":
        if (prop.value.trim().toUpperCase() === "VEVENT") flush();
        break;
      case "UID":
        current.uid = prop.value;
        break;
      case "SUMMARY":
        current.summary = unescapeText(prop.value).trim();
        break;
      case "DESCRIPTION":
        current.description = cleanDescription(prop.value);
        break;
      case "LOCATION":
        current.location = unescapeText(prop.value).trim();
        break;
      case "DTSTART": {
        const parsed = parseDate(prop.value, prop.params);
        if (parsed) {
          current.dtstart = parsed.date;
          current.allDay = parsed.allDay;
        }
        break;
      }
      case "DTEND": {
        const parsed = parseDate(prop.value, prop.params);
        if (parsed) current.end = parsed.date;
        break;
      }
      case "RRULE":
        current.rrule = prop.value;
        break;
    }
  }
  return events;
}

function effectiveEnd(allDay: boolean, start: Date, end: Date | null): Date {
  if (end) return end;
  if (allDay) {
    const d = new Date(start);
    d.setHours(23, 59, 59, 999);
    return d;
  }
  return new Date(start.getTime() + 3600000);
}

export function upcomingEvents(
  raws: RawEvent[],
  from: Date,
  to: Date,
  limit = 8
): CalEvent[] {
  const out: { start: Date; end: Date | null; ev: Omit<CalEvent, "start"> }[] = [];
  for (const raw of raws) {
    for (const start of expandRRule(raw, from, to)) {
      const end = raw.end
        ? new Date(start.getTime() + (raw.end.getTime() - raw.start.getTime()))
        : null;
      out.push({
        start,
        end,
        ev: {
          uid: raw.uid,
          title: raw.summary,
          description: raw.description,
          end,
          allDay: raw.allDay,
        },
      });
    }
  }
  out.sort((a, b) => a.start.getTime() - b.start.getTime());
  return out
    .filter(
      (o) =>
        o.start <= to &&
        effectiveEnd(o.ev.allDay, o.start, o.end).getTime() >= from.getTime()
    )
    .slice(0, limit)
    .map((o) => ({ ...o.ev, start: o.start }));
}
