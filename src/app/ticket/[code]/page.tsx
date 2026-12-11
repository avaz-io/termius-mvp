import type { Metadata } from "next";
import { Suspense } from "react";
import QRCode from "qrcode";
import { TicketNotFound, TicketSkeleton, TicketView } from "@/components/ticket/ticket-view";
import { getTicket, parseTicketCode } from "@/lib/tickets";

export async function generateMetadata({ params }: PageProps<"/ticket/[code]">): Promise<Metadata> {
  const code = parseTicketCode((await params).code);
  return {
    title: code ? `Ticket ${code}` : "Ticket",
    robots: { index: false, follow: false },
  };
}

export default function TicketPage({ params, searchParams }: PageProps<"/ticket/[code]">) {
  return (
    <Suspense fallback={<TicketSkeleton />}>
      <TicketLoader params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function TicketLoader({ params, searchParams }: Pick<PageProps<"/ticket/[code]">, "params" | "searchParams">) {
  const [{ code: raw }, query] = await Promise.all([params, searchParams]);
  const code = parseTicketCode(raw);
  const ticket = code
    ? await getTicket(code).catch((error) => {
        console.error("[ticket] lookup failed", error);
        return null;
      })
    : null;
  if (!ticket) return <TicketNotFound />;

  // The QR code is drawn on the server as SVG: no extra JavaScript in the browser.
  const qrSvg = await QRCode.toString(ticket.code, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark: "#14213D", light: "#FFFFFF" },
  });

  return <TicketView ticket={ticket} qrSvg={qrSvg} isNew={query.new === "1"} />;
}
