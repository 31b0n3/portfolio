import { CALENDAR } from "@/lib/config";

export const revalidate = 300;

export async function GET() {
  const id = CALENDAR.googleCalendarId.trim();
  if (!id) {
    return Response.json({ error: "calendar_not_configured" }, { status: 404 });
  }
  try {
    const res = await fetch(
      `https://calendar.google.com/calendar/ical/${encodeURIComponent(id)}/public/basic.ics`,
      { next: { revalidate: 300 }, redirect: "follow", signal: AbortSignal.timeout(6000) }
    );
    if (!res.ok) {
      return Response.json({ error: `upstream_${res.status}` }, { status: 502 });
    }
    const text = await res.text();
    return new Response(text, {
      status: 200,
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch {
    return Response.json({ error: "upstream_failed" }, { status: 502 });
  }
}
