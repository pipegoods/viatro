"use client";

import { useState } from "react";
import { startTransition, addTransitionType, ViewTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, MapPin, Pencil, Trash2 } from "lucide-react";
import type { EventForDashboard } from "@/features/dashboard/types";
import { getStatusLabel } from "@/lib/event-status";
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
import { DownloadReportButton } from "@/components/viatro/download-report-button";
import { isEventClosed } from "@/lib/event-access";

type EventDetailsProps = {
  event: EventForDashboard | null;
};

export function EventDetails({ event }: EventDetailsProps) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (!event) return null;

  const eventId = event.id;
  const statusLabel = getStatusLabel(event.status);
  const closed = isEventClosed(event.status);

  async function handleDelete() {
    const result = await deleteEventAction(eventId);
    if (result.success) {
      startTransition(() => {
        addTransitionType("nav-back");
        router.push("/events");
      });
    } else {
      setDeleteError(result.formError ?? "No se pudo eliminar.");
      setTimeout(() => setDeleteError(null), 4000);
    }
  }

  return (
    <>
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-3">
              <ViewTransition
                name={`event-name-${event.id}`}
                share="text-morph"
              >
                <h2 className="text-lg font-bold text-foreground">
                  {event.name}
                </h2>
              </ViewTransition>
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
          <div className="flex flex-wrap items-center gap-2">
            {!closed && (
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
            )}
            <DownloadReportButton eventId={eventId} />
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
      {deleteError && (
        <div
          role="alert"
          className="fixed right-4 bottom-4 z-50 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive shadow-lg"
        >
          {deleteError}
        </div>
      )}
    </>
  );
}
