import { getCategoryLabel } from "@/features/movements/category-ui";

export const MOVEMENT_SORT_VALUES = [
  "date-desc",
  "date-asc",
  "category-asc",
  "category-desc",
] as const;

export type MovementSortKey = (typeof MOVEMENT_SORT_VALUES)[number];

export const MOVEMENT_SORT_OPTIONS: {
  value: MovementSortKey;
  label: string;
}[] = [
  { value: "date-desc", label: "Fecha: más recientes" },
  { value: "date-asc", label: "Fecha: más antiguas" },
  { value: "category-asc", label: "Categoría: A → Z" },
  { value: "category-desc", label: "Categoría: Z → A" },
];

export const DEFAULT_MOVEMENT_SORT: MovementSortKey = "date-desc";

type SortableMovement = {
  dateISO: string;
  category: string;
};

function compareByDateDesc(a: SortableMovement, b: SortableMovement): number {
  return b.dateISO.localeCompare(a.dateISO);
}

function compareByCategoryAsc(
  a: SortableMovement,
  b: SortableMovement
): number {
  return getCategoryLabel(a.category).localeCompare(
    getCategoryLabel(b.category),
    "es"
  );
}

export function sortMovements<T extends SortableMovement>(
  movements: T[],
  sort: MovementSortKey
): T[] {
  const items = [...movements];

  items.sort((a, b) => {
    switch (sort) {
      case "date-desc":
        return compareByDateDesc(a, b);
      case "date-asc":
        return -compareByDateDesc(a, b);
      case "category-asc":
        return compareByCategoryAsc(a, b) || compareByDateDesc(a, b);
      case "category-desc":
        return -compareByCategoryAsc(a, b) || compareByDateDesc(a, b);
      default:
        return compareByDateDesc(a, b);
    }
  });

  return items;
}
