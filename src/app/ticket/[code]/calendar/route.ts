import { buildVisitIcs } from "@/lib/ics";
import { getTicket, parseTicketCode } from "@/lib/tickets";

// "Add to calendar": a one-event .ics file for the booked visit.
export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const code = parseTicketCode((await params).code);
  const ticket = code ? await getTicket(code).catch(() => null) : null;
  if (!ticket) return new Response("Ticket not found", { status: 404 });

  const url = new URL(request.url);
  const uz = url.searchParams.get("lang") === "uz";
  const { centre } = ticket;
  const liveQueue = `${url.origin}/centres/${centre.slug}`;

  const ics = buildVisitIcs({
    uid: `${ticket.code}@termius`,
    date: ticket.date,
    time: ticket.time,
    durationMin: 30,
    summary: uz ? `${centre.name}: bron ${ticket.code}` : `${centre.name}: booked visit ${ticket.code}`,
    location: centre.address,
    description: uz
      ? `Bron kodi: ${ticket.code}. Kodni markazda ko'rsating.\nJonli navbat: ${liveQueue}`
      : `Booking code: ${ticket.code}. Show this code at the centre.\nLive queue: ${liveQueue}`,
    alarm: uz ? `${centre.name}: tashrifgacha 1 soat qoldi` : `Your visit to ${centre.name} is in 1 hour`,
    url: `${url.origin}/ticket/${ticket.code}`,
  });

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="termius-${ticket.code}.ics"`,
      "Cache-Control": "private, no-store",
    },
  });
}
