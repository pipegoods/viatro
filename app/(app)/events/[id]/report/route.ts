import type { NextRequest } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getDashboardData } from "@/features/dashboard/services/getDashboardData";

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

  const XLSX = await import("xlsx");

  const rows: (string | number | null)[][] = [];
  const hyperlinkRows: { rowIndex: number; url: string }[] = [];

  rows.push([
    `VIATRO — Reporte de evento`,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
  ]);
  rows.push([]);

  const statusLabel =
    activeEvent.status === "PLANNING"
      ? "Planeación"
      : activeEvent.status === "IN_PROGRESS"
        ? "En curso"
        : "Finalizado";

  rows.push(["Evento", activeEvent.name]);
  rows.push(["Estado", statusLabel]);
  rows.push(["Fechas", `${activeEvent.startDate} — ${activeEvent.endDate}`]);
  rows.push(["Ciudades", activeEvent.cities.join(" / ")]);
  rows.push(["Presupuesto viáticos (COP)", summary.viaticBudget]);
  rows.push(["Viáticos usados (COP)", summary.viaticUsed]);
  rows.push(["Saldo viáticos (COP)", summary.viaticRemaining]);
  rows.push(["Ingresos (COP)", summary.incomes]);
  rows.push(["Balance (COP)", summary.balance]);

  rows.push([]);

  rows.push([
    "Fecha",
    "Tipo",
    "Categoría",
    "Descripción",
    "Ciudad",
    "Monto (COP)",
    "Facturar a",
    "Correo de facturación",
    "Adjunto",
  ]);

  for (const m of movements) {
    const rowIndex = rows.length;
    rows.push([
      m.date,
      m.type === "income" ? "Ingreso" : "Gasto",
      m.category,
      m.description,
      m.city ?? null,
      m.amount,
      m.billingLabel ?? "",
      m.billingEmail ?? "",
      m.attachmentUrl ? "Ver comprobante" : "",
    ]);

    if (m.attachmentUrl) {
      hyperlinkRows.push({ rowIndex, url: m.attachmentUrl });
    }
  }

  rows.push([]);
  rows.push(["Total movimientos (gastos)", summary.viaticUsed]);
  rows.push(["Saldo de viáticos", summary.viaticRemaining]);

  const worksheet = XLSX.utils.aoa_to_sheet(rows);

  worksheet["!cols"] = [
    { wch: 12 },
    { wch: 10 },
    { wch: 14 },
    { wch: 40 },
    { wch: 18 },
    { wch: 14 },
    { wch: 18 },
    { wch: 28 },
    { wch: 22 },
  ];

  worksheet["!merges"] = [
    {
      s: { r: 0, c: 0 },
      e: { r: 0, c: 8 },
    },
  ];

  for (const { rowIndex, url } of hyperlinkRows) {
    const cellAddress = XLSX.utils.encode_cell({ r: rowIndex, c: 8 });
    const cell = worksheet[cellAddress];
    if (cell) {
      cell.l = {
        Target: url,
        Tooltip: "Abrir comprobante",
      };
    }
  }

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Reporte");

  const arrayBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const filename = `viatro-reporte-evento-${activeEvent.id}.xlsx`;

  return new Response(arrayBuffer, {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
      "Content-Length": String(arrayBuffer.byteLength),
    },
  });
}
