import type { NextRequest } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getDashboardData } from "@/features/dashboard/services/getDashboardData";
import {
  buildEventReportWorkbook,
  getEventReportFilename,
} from "@/features/reports/build-event-report";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();

  if (!userId) {
    return new Response("No autorizado", { status: 401 });
  }

  const { id: eventId } = await params;

  const { activeEvent, movements, summary } = await getDashboardData(
    userId,
    eventId
  );

  if (!activeEvent || activeEvent.id !== eventId || !summary) {
    return new Response("Evento no encontrado", { status: 404 });
  }

  const buffer = await buildEventReportWorkbook({
    event: activeEvent,
    movements,
    summary,
  });

  const filename = getEventReportFilename(activeEvent);
  const body = new Uint8Array(buffer);

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
      "Content-Length": String(body.byteLength),
    },
  });
}
