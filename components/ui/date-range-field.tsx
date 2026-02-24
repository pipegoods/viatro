"use client";

import * as React from "react";
import { CalendarIcon } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { formatDate, formatDateISO, parseLocalDate } from "@/lib/format";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type DateRangeFieldProps = {
  startName: string;
  endName: string;
  label?: string;
  defaultStart?: string;
  defaultEnd?: string;
  required?: boolean;
  placeholder?: string;
  error?: string;
  className?: string;
};

export function DateRangeField({
  startName,
  endName,
  label = "Fechas del evento",
  defaultStart,
  defaultEnd,
  required,
  placeholder = "Selecciona inicio y fin",
  error,
  className,
}: DateRangeFieldProps) {
  const [open, setOpen] = React.useState(false);
  const [range, setRange] = React.useState<DateRange | undefined>(() => {
    if (defaultStart && defaultEnd) {
      return {
        from: parseLocalDate(defaultStart),
        to: parseLocalDate(defaultEnd),
      };
    }
    if (defaultStart) {
      return { from: parseLocalDate(defaultStart), to: undefined };
    }
    return undefined;
  });

  const fieldId = `${startName}-range`;
  const labelId = `${fieldId}-label`;

  const handleSelect = (r: DateRange | undefined) => {
    setRange(r);
    if (r?.from && r?.to) setOpen(false);
  };

  const displayText = range?.from
    ? range.to
      ? `${formatDate(range.from)} — ${formatDate(range.to)}`
      : formatDate(range.from)
    : placeholder;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <Label id={labelId} htmlFor={fieldId}>
          {label}
        </Label>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            id={fieldId}
            aria-labelledby={labelId}
            aria-describedby={error ? `${fieldId}-error` : undefined}
            variant="outline"
            className={cn(
              "w-full justify-start text-left font-normal",
              !range?.from && "text-muted-foreground"
            )}
            aria-required={required}
            aria-invalid={!!error}
          >
            <CalendarIcon className="mr-2 size-4 shrink-0" />
            {displayText}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="range"
            defaultMonth={range?.from}
            selected={range}
            onSelect={handleSelect}
            numberOfMonths={2}
            initialFocus
          />
        </PopoverContent>
      </Popover>
      <input
        type="hidden"
        name={startName}
        value={range?.from ? formatDateISO(range.from) : ""}
        required={required}
        aria-hidden
      />
      <input
        type="hidden"
        name={endName}
        value={range?.to ? formatDateISO(range.to) : ""}
        required={required}
        aria-hidden
      />
      {error && (
        <p
          id={`${fieldId}-error`}
          className="text-xs text-destructive"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}
