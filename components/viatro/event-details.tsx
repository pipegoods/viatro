"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, MapPin, Pencil, Trash2 } from "lucide-react";
import type { EventForDashboard } from "@/features/dashboard/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteEventAction } from "@/app/actions/events";
import { EditEventSheet } from "@/components/viatro/edit-event-sheet";

type EventDetailsProps = {
  event: EventForDashboard | null;
};

function getStatusLabel(status: EventForDashboard["status"]) {
  switch (status) {
    case "PLANNING":
      return "Planeación";
    case "IN_PROGRESS":
      return "En curso";
    case "FINISHED":
      return "Finalizado";
    default:
      return "Evento";
  }
}

export function EventDetails({ event }: EventDetailsProps) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);

  if (!event) return null;

  const eventId = event.id;
  const statusLabel = getStatusLabel(event.status);

  async function handleDelete() {
    const result = await deleteEventAction(eventId);
    if (result.success) {
      router.push("/events");
      router.refresh();
    } else {
      alert(result.formError ?? "No se pudo eliminar.");
    }
  }

  return (
    <>
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-foreground">
                {event.name}
              </h2>
              <Badge className="rounded-full border-primary/20 bg-primary/10 text-primary hover:bg-primary/10">
                {statusLabel}
              </Badge>
            </div>
            {event.description && (
              <p className="text-sm text-muted-foreground">
                {event.description}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditOpen(true)}
              aria-label="Editar evento"
            >
              <Pencil className="size-4" />
              Editar
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  aria-label="Eliminar evento"
                >
                  <Trash2 className="size-4" />
                  Eliminar
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Eliminar este evento?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Se borrarán todos los movimientos asociados. Esta acción no
                    se puede deshacer.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete}>
                    Eliminar
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-5">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarDays className="size-4 text-primary" />
            <span>
              {event.startDate} — {event.endDate}
            </span>
          </div>
          {event.cities.length > 0 && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="size-4 text-primary" />
              <span>{event.cities.join(", ")}</span>
            </div>
          )}
        </div>
      </div>
      {editOpen && (
        <EditEventSheet
          event={event}
          open={editOpen}
          onOpenChange={setEditOpen}
        />
      )}
    </>
  );
}
