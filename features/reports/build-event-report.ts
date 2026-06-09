import ExcelJS from "exceljs";
import type {
  EventForDashboard,
  MovementForDashboard,
  SummaryData,
} from "@/features/dashboard/types";
import { getCategoryLabel } from "@/features/movements/category-ui";
import { formatCOP } from "@/lib/format";
import { dianInvoiceUrl } from "@/lib/dian";
import {
  applyKpiValueStyle,
  applyLabelStyle,
  applyMoneyStyle,
  applySectionHeaderStyle,
  applyTableHeaderStyle,
  applyTitleStyle,
  applyValueStyle,
  applyZebraRow,
  VIATRO_COLORS,
} from "@/features/reports/excel-theme";

export type EventReportInput = {
  event: EventForDashboard;
  movements: MovementForDashboard[];
  summary: SummaryData;
};

function eventStatusLabel(status: EventForDashboard["status"]): string {
  switch (status) {
    case "PLANNING":
      return "Planeación";
    case "IN_PROGRESS":
      return "En curso";
    case "FINISHED":
      return "Finalizado";
  }
}

function movementTypeLabel(type: MovementForDashboard["type"]): string {
  return type === "income" ? "Ingreso" : "Gasto";
}

function formatGeneratedAt(): string {
  return new Date().toLocaleString("es-CO", {
    dateStyle: "long",
    timeStyle: "short",
  });
}

function slugifyFilename(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60)
    .toLowerCase();
}

export function getEventReportFilename(event: EventForDashboard): string {
  const slug = slugifyFilename(event.name) || event.id;
  const date = new Date().toISOString().slice(0, 10);
  return `viatro-reporte-${slug}-${date}.xlsx`;
}

type CategoryAggregate = {
  key: string;
  label: string;
  count: number;
  expenses: number;
  incomes: number;
};

type CityAggregate = {
  city: string;
  count: number;
  expenses: number;
  incomes: number;
};

function aggregateByCategory(
  movements: MovementForDashboard[]
): CategoryAggregate[] {
  const map = new Map<string, CategoryAggregate>();

  for (const m of movements) {
    const key = m.category;
    const existing = map.get(key) ?? {
      key,
      label: getCategoryLabel(key),
      count: 0,
      expenses: 0,
      incomes: 0,
    };
    existing.count += 1;
    if (m.type === "income") {
      existing.incomes += m.amount;
    } else {
      existing.expenses += m.amount;
    }
    map.set(key, existing);
  }

  return [...map.values()].sort((a, b) => b.expenses - a.expenses);
}

function aggregateByCity(movements: MovementForDashboard[]): CityAggregate[] {
  const map = new Map<string, CityAggregate>();

  for (const m of movements) {
    const city = m.city?.trim() || "Sin ciudad";
    const existing = map.get(city) ?? {
      city,
      count: 0,
      expenses: 0,
      incomes: 0,
    };
    existing.count += 1;
    if (m.type === "income") {
      existing.incomes += m.amount;
    } else {
      existing.expenses += m.amount;
    }
    map.set(city, existing);
  }

  return [...map.values()].sort((a, b) => b.expenses - a.expenses);
}

function addSummaryRow(
  sheet: ExcelJS.Worksheet,
  row: number,
  label: string,
  value: string | number,
  options?: { money?: boolean; highlight?: "success" | "warning" }
): number {
  const labelCell = sheet.getCell(row, 1);
  const valueCell = sheet.getCell(row, 2);
  labelCell.value = label;
  applyLabelStyle(labelCell);
  valueCell.value = value;
  if (options?.money && typeof value === "number") {
    applyMoneyStyle(valueCell, options.highlight);
  } else {
    applyValueStyle(valueCell);
  }
  return row + 1;
}

function buildSummarySheet(
  workbook: ExcelJS.Workbook,
  event: EventForDashboard,
  summary: SummaryData
) {
  const sheet = workbook.addWorksheet("Resumen", {
    views: [{ showGridLines: false }],
    properties: { defaultRowHeight: 20 },
  });

  sheet.columns = [
    { width: 28 },
    { width: 22 },
    { width: 4 },
    { width: 22 },
    { width: 22 },
    { width: 4 },
  ];

  sheet.mergeCells("A1:F1");
  const titleCell = sheet.getCell("A1");
  titleCell.value = "VIATRO — Reporte de evento";
  applyTitleStyle(titleCell);
  sheet.getRow(1).height = 36;

  sheet.mergeCells("A2:F2");
  const subtitleCell = sheet.getCell("A2");
  subtitleCell.value = `Generado el ${formatGeneratedAt()} · Montos en COP (valores finales, sin IVA)`;
  applyLabelStyle(subtitleCell);
  sheet.getRow(2).height = 22;

  let row = 4;
  sheet.mergeCells(`A${row}:F${row}`);
  const eventHeader = sheet.getCell(row, 1);
  eventHeader.value = "Datos del evento";
  applySectionHeaderStyle(eventHeader);
  sheet.getRow(row).height = 24;
  row += 1;

  row = addSummaryRow(sheet, row, "Evento", event.name);
  row = addSummaryRow(sheet, row, "Estado", eventStatusLabel(event.status));
  row = addSummaryRow(
    sheet,
    row,
    "Fechas",
    `${event.startDate} — ${event.endDate}`
  );
  row = addSummaryRow(sheet, row, "Ciudades", event.cities.join(" · "));

  row += 1;
  sheet.mergeCells(`A${row}:F${row}`);
  const finHeader = sheet.getCell(row, 1);
  finHeader.value = "Resumen financiero";
  applySectionHeaderStyle(finHeader);
  sheet.getRow(row).height = 24;
  row += 1;

  const kpiStart = row;
  const kpis: {
    label: string;
    value: number;
    variant: "default" | "success" | "warning";
  }[] = [
    {
      label: "Presupuesto viáticos",
      value: summary.viaticBudget,
      variant: "default",
    },
    {
      label: "Viáticos usados (gastos)",
      value: summary.viaticUsed,
      variant: "default",
    },
    {
      label: "Saldo viáticos",
      value: summary.viaticRemaining,
      variant: summary.withinBudget ? "success" : "warning",
    },
    { label: "Total ingresos", value: summary.incomes, variant: "success" },
    {
      label: "Balance (ingresos − gastos)",
      value: summary.balance,
      variant: summary.balance >= 0 ? "success" : "warning",
    },
  ];

  for (const kpi of kpis) {
    const labelCell = sheet.getCell(row, 1);
    labelCell.value = kpi.label;
    applyLabelStyle(labelCell);
    const valueCell = sheet.getCell(row, 2);
    valueCell.value = kpi.value;
    applyKpiValueStyle(valueCell, kpi.variant);
    row += 1;
  }

  row += 1;
  const statusCell = sheet.getCell(row, 1);
  statusCell.value = "Estado del presupuesto de viáticos";
  applyLabelStyle(statusCell);
  const statusValue = sheet.getCell(row, 2);
  statusValue.value = summary.withinBudget
    ? "Dentro del presupuesto"
    : "Presupuesto excedido";
  applyValueStyle(statusValue);
  if (!summary.withinBudget) {
    statusValue.font = {
      name: "Calibri",
      size: 10,
      bold: true,
      color: { argb: VIATRO_COLORS.warning },
    };
  }

  void kpiStart;
}

const MOVEMENT_HEADERS = [
  "Fecha",
  "Tipo",
  "Categoría",
  "Descripción",
  "Ciudad",
  "Monto (COP)",
  "Facturar a",
  "Correo facturación",
  "Comprobante",
  "Factura DIAN",
] as const;

function buildMovementsSheet(
  workbook: ExcelJS.Workbook,
  movements: MovementForDashboard[]
) {
  const sheet = workbook.addWorksheet("Movimientos", {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  sheet.columns = [
    { width: 14 },
    { width: 10 },
    { width: 16 },
    { width: 36 },
    { width: 16 },
    { width: 14 },
    { width: 20 },
    { width: 26 },
    { width: 18 },
    { width: 18 },
  ];

  const headerRow = sheet.getRow(1);
  headerRow.height = 28;
  MOVEMENT_HEADERS.forEach((title, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.value = title;
    applyTableHeaderStyle(cell);
  });

  let dataRowIndex = 0;
  for (const m of movements) {
    const row = sheet.addRow([
      m.date,
      movementTypeLabel(m.type),
      getCategoryLabel(m.category),
      m.description || "—",
      m.city ?? "—",
      m.type === "income" ? m.amount : -m.amount,
      m.billingLabel ?? "",
      m.billingEmail ?? "",
      m.attachmentUrl ? "Ver comprobante" : "—",
      m.cufe ? "Ver factura" : "—",
    ]);

    const cells = MOVEMENT_HEADERS.map((_, i) => row.getCell(i + 1));
    applyZebraRow(cells, dataRowIndex);
    dataRowIndex += 1;

    const moneyCell = row.getCell(6);
    moneyCell.value = m.type === "income" ? m.amount : -m.amount;
    applyMoneyStyle(moneyCell, m.type === "income" ? "success" : undefined);

    if (m.attachmentUrl) {
      const linkCell = row.getCell(9);
      linkCell.value = {
        text: "Ver comprobante",
        hyperlink: m.attachmentUrl,
        tooltip: "Abrir comprobante adjunto",
      };
      linkCell.font = {
        name: "Calibri",
        size: 10,
        color: { argb: VIATRO_COLORS.coralDark },
        underline: true,
      };
    }

    if (m.cufe) {
      const dianCell = row.getCell(10);
      dianCell.value = {
        text: m.invoiceNumber ? `Factura ${m.invoiceNumber}` : "Ver factura",
        hyperlink: dianInvoiceUrl(m.cufe),
        tooltip: "Consultar la factura validada en la DIAN",
      };
      dianCell.font = {
        name: "Calibri",
        size: 10,
        color: { argb: VIATRO_COLORS.coralDark },
        underline: true,
      };
    }
  }

  if (movements.length > 0) {
    sheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: movements.length + 1, column: MOVEMENT_HEADERS.length },
    };
  }
}

function buildAggregateSheet(
  workbook: ExcelJS.Workbook,
  name: string,
  groupLabel: string,
  rows: { label: string; count: number; expenses: number; incomes: number }[]
) {
  const sheet = workbook.addWorksheet(name, {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  sheet.columns = [
    { width: 24 },
    { width: 12 },
    { width: 16 },
    { width: 16 },
    { width: 14 },
  ];

  const headers = [
    groupLabel,
    "Movimientos",
    "Total gastos (COP)",
    "Total ingresos (COP)",
    "Neto (COP)",
  ];
  const headerRow = sheet.getRow(1);
  headerRow.height = 26;
  headers.forEach((h, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.value = h;
    applyTableHeaderStyle(cell);
  });

  let totalExpenses = 0;
  let totalIncomes = 0;

  rows.forEach((r, idx) => {
    const net = r.incomes - r.expenses;
    totalExpenses += r.expenses;
    totalIncomes += r.incomes;
    const row = sheet.addRow([r.label, r.count, r.expenses, r.incomes, net]);
    const cells = headers.map((_, i) => row.getCell(i + 1));
    applyZebraRow(cells, idx);
    applyMoneyStyle(row.getCell(3));
    applyMoneyStyle(row.getCell(4), "success");
    applyMoneyStyle(row.getCell(5), net >= 0 ? "success" : "warning");
  });

  if (rows.length > 0) {
    const totalRow = sheet.addRow([
      "Total",
      rows.reduce((s, r) => s + r.count, 0),
      totalExpenses,
      totalIncomes,
      totalIncomes - totalExpenses,
    ]);
    totalRow.font = { name: "Calibri", size: 10, bold: true };
    applyMoneyStyle(totalRow.getCell(3));
    applyMoneyStyle(totalRow.getCell(4), "success");
    applyMoneyStyle(
      totalRow.getCell(5),
      totalIncomes - totalExpenses >= 0 ? "success" : "warning"
    );

    sheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: rows.length + 1, column: headers.length },
    };
  }
}

export async function buildEventReportWorkbook(
  input: EventReportInput
): Promise<ExcelJS.Buffer> {
  const { event, movements, summary } = input;

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Viatro";
  workbook.created = new Date();
  workbook.modified = new Date();
  workbook.company = "Viatro";

  buildSummarySheet(workbook, event, summary);
  buildMovementsSheet(workbook, movements);

  buildAggregateSheet(
    workbook,
    "Por categoría",
    "Categoría",
    aggregateByCategory(movements).map((r) => ({
      label: r.label,
      count: r.count,
      expenses: r.expenses,
      incomes: r.incomes,
    }))
  );

  buildAggregateSheet(
    workbook,
    "Por ciudad",
    "Ciudad",
    aggregateByCity(movements).map((r) => ({
      label: r.city,
      count: r.count,
      expenses: r.expenses,
      incomes: r.incomes,
    }))
  );

  return workbook.xlsx.writeBuffer();
}

/** Texto legible para vista previa / logs */
export function formatReportSummaryText(summary: SummaryData): string {
  return [
    `Viáticos: ${formatCOP(summary.viaticUsed)} / ${formatCOP(summary.viaticBudget)}`,
    `Saldo viáticos: ${formatCOP(summary.viaticRemaining)}`,
    `Balance: ${formatCOP(summary.balance)}`,
  ].join(" · ");
}
