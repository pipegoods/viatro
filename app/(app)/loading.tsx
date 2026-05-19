import { ViewTransition } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function AppLoading() {
  return (
    <ViewTransition exit="slide-down">
      <div className="flex flex-col gap-6 px-4 py-6 lg:px-8 lg:py-8">
        <Skeleton className="h-9 w-48 rounded-xl" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <Skeleton
              key={`loading-card-${n}`}
              className={cn("h-24 rounded-2xl", "border border-border")}
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Skeleton className="h-40 rounded-2xl lg:col-span-2" />
          <div className="h-40 rounded-2xl border-2 border-dashed border-primary/20 bg-muted/50" />
        </div>
        <div className="space-y-3">
          <Skeleton className="h-4 w-32" />
          <div className="flex flex-col gap-2">
            {[1, 2, 3, 4].map((n) => (
              <Skeleton key={`loading-row-${n}`} className="h-14 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    </ViewTransition>
  );
}
