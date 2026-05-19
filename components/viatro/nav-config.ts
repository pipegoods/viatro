import type { LucideIcon } from "lucide-react";
import { LayoutDashboard, CalendarDays, Receipt, FileText } from "lucide-react";

export type NavItem = {
  icon: LucideIcon;
  label: string;
  href: string;
};

/** Navegación principal (máx. 4 ítems — Miller's Law) */
export const mainNavItems: NavItem[] = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: CalendarDays, label: "Mis eventos", href: "/events" },
  { icon: Receipt, label: "Movimientos", href: "/movements" },
  { icon: FileText, label: "Facturación", href: "/billing" },
];

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
