import { cn } from "@/lib/utils";

export default function AppLoading() {
  return (
    <div className="flex flex-col gap-6 px-4 py-6 lg:px-8 lg:py-8">
      <div className="h-9 w-48 animate-pulse rounded-xl bg-muted" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={`loading-card-${i}`}
            className={cn(
              "h-24 animate-pulse rounded-2xl bg-muted",
              "border border-border"
            )}
          />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="h-40 animate-pulse rounded-2xl bg-muted lg:col-span-2" />
        <div className="h-40 animate-pulse rounded-2xl border-2 border-dashed border-primary/20 bg-muted/50" />
      </div>
      <div className="space-y-3">
        <div className="h-4 w-32 animate-pulse rounded bg-muted" />
        <div className="flex flex-col gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={`loading-row-${i}`} className="h-14 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    </div>
  );
}
