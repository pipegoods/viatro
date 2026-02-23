import { CalendarDays, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function EventDetails() {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-foreground">
              Conferencia Tech 2026
            </h2>
            <Badge className="rounded-full border-primary/20 bg-primary/10 text-primary hover:bg-primary/10">
              En curso
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Tres días de conferencia con talleres, keynotes y networking.
          </p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-5">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays className="size-4 text-primary" />
          <span>15 mar — 17 mar 2026</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="size-4 text-primary" />
          <span>Bogotá, Medellín</span>
        </div>
      </div>
    </div>
  );
}
