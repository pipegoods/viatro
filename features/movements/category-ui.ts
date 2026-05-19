import type { LucideIcon } from "lucide-react";
import {
  BedDouble,
  Briefcase,
  Car,
  CircleParking,
  Coins,
  Package,
  PartyPopper,
  Shirt,
  Smartphone,
  Tag,
  Ticket,
  UtensilsCrossed,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  MOVEMENT_CATEGORY_VALUES,
} from "@/features/movements/schema";

type MovementCategory = (typeof MOVEMENT_CATEGORY_VALUES)[number];

export const CATEGORY_ICONS: Record<MovementCategory, LucideIcon> = {
  TRANSPORTE: Car,
  ESTACIONAMIENTO: CircleParking,
  HOSPEDAJE: BedDouble,
  COMIDA: UtensilsCrossed,
  ENTRETENIMIENTO: PartyPopper,
  COMUNICACIONES: Smartphone,
  INSCRIPCION: Ticket,
  LAVANDERIA: Shirt,
  PROPINAS: Coins,
  MATERIALES: Package,
  HONORARIOS: Briefcase,
  OTROS: Tag,
};

export function isMovementCategory(value: string): value is MovementCategory {
  return MOVEMENT_CATEGORY_VALUES.includes(value as MovementCategory);
}

export function getCategoryIcon(category: string): LucideIcon {
  if (isMovementCategory(category)) {
    return CATEGORY_ICONS[category];
  }
  return Tag;
}

export function getCategoryLabel(category: string): string {
  if (isMovementCategory(category)) {
    return CATEGORY_LABELS[category];
  }
  return category;
}
