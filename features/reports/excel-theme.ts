import type ExcelJS from "exceljs";

/** Colores Viatro (Brand Book) en ARGB para Excel */
export const VIATRO_COLORS = {
  coral: "FFFF8A7A",
  coralDark: "FFE86A5A",
  coralSoft: "FFFFD1C9",
  background: "FFFFF4F2",
  text: "FF3A1F1B",
  textMuted: "FF6B5F5D",
  border: "FFE8E2E1",
  white: "FFFFFFFF",
  success: "FF6B8E6B",
  warning: "FFC4902E",
  rowAlt: "FFF5F0EF",
} as const;

export const COP_NUM_FMT = '"$"#,##0_);("$"#,##0)';

export function applyTitleStyle(cell: ExcelJS.Cell) {
  cell.font = {
    name: "Calibri",
    size: 18,
    bold: true,
    color: { argb: VIATRO_COLORS.text },
  };
  cell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: VIATRO_COLORS.background },
  };
  cell.alignment = { vertical: "middle", horizontal: "left" };
}

export function applySectionHeaderStyle(cell: ExcelJS.Cell) {
  cell.font = {
    name: "Calibri",
    size: 11,
    bold: true,
    color: { argb: VIATRO_COLORS.white },
  };
  cell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: VIATRO_COLORS.coral },
  };
  cell.alignment = { vertical: "middle", horizontal: "left" };
}

export function applyTableHeaderStyle(cell: ExcelJS.Cell) {
  cell.font = {
    name: "Calibri",
    size: 10,
    bold: true,
    color: { argb: VIATRO_COLORS.white },
  };
  cell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: VIATRO_COLORS.coralDark },
  };
  cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
  cell.border = {
    bottom: { style: "thin", color: { argb: VIATRO_COLORS.border } },
  };
}

export function applyLabelStyle(cell: ExcelJS.Cell) {
  cell.font = {
    name: "Calibri",
    size: 10,
    color: { argb: VIATRO_COLORS.textMuted },
  };
  cell.alignment = { vertical: "middle", horizontal: "left" };
}

export function applyValueStyle(cell: ExcelJS.Cell) {
  cell.font = {
    name: "Calibri",
    size: 10,
    color: { argb: VIATRO_COLORS.text },
  };
  cell.alignment = { vertical: "middle", horizontal: "left" };
}

export function applyMoneyStyle(
  cell: ExcelJS.Cell,
  highlight?: "success" | "warning"
) {
  cell.font = {
    name: "Calibri",
    size: 10,
    bold: true,
    color: {
      argb:
        highlight === "success"
          ? VIATRO_COLORS.success
          : highlight === "warning"
            ? VIATRO_COLORS.warning
            : VIATRO_COLORS.text,
    },
  };
  cell.numFmt = COP_NUM_FMT;
  cell.alignment = { vertical: "middle", horizontal: "right" };
}

export function applyZebraRow(cells: ExcelJS.Cell[], rowIndex: number) {
  if (rowIndex % 2 === 0) return;
  for (const cell of cells) {
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: VIATRO_COLORS.rowAlt },
    };
  }
}

export function applyKpiValueStyle(
  cell: ExcelJS.Cell,
  variant: "default" | "success" | "warning"
) {
  cell.font = {
    name: "Calibri",
    size: 14,
    bold: true,
    color: {
      argb:
        variant === "success"
          ? VIATRO_COLORS.success
          : variant === "warning"
            ? VIATRO_COLORS.warning
            : VIATRO_COLORS.text,
    },
  };
  cell.numFmt = COP_NUM_FMT;
  cell.alignment = { vertical: "middle", horizontal: "right" };
}
