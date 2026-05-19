import { Lock } from "lucide-react";
import {
  EVENT_CLOSED_BANNER_DESCRIPTION,
  EVENT_CLOSED_BANNER_TITLE,
} from "@/lib/event-access";

export function EventClosedBanner() {
  return (
    <div
      role="status"
      className="flex gap-3 rounded-2xl border border-warning/30 bg-warning/10 px-4 py-3"
    >
      <Lock className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground">
          {EVENT_CLOSED_BANNER_TITLE}
        </p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {EVENT_CLOSED_BANNER_DESCRIPTION}
        </p>
      </div>
    </div>
  );
}
