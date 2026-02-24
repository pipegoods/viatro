"use client";

import * as React from "react";
import { CalendarIcon } from "lucide-react";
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

type DateFieldProps = {
  id?: string;
  name: string;
  label: string;
  defaultValue?: string;
  min?: string;
  max?: string;
  required?: boolean;
  placeholder?: string;
  error?: string;
  className?: string;
};

export function DateField({
  id,
  name,
  label,
  defaultValue,
  min,
  max,
  required,
  placeholder = "Selecciona una fecha",
  error,
  className,
}: DateFieldProps) {
  const [open, setOpen] = React.useState(false);
  const [date, setDate] = React.useState<Date | undefined>(() =>
    defaultValue ? parseLocalDate(defaultValue) : undefined
  );

  const minDate = min ? parseLocalDate(min) : undefined;
  const maxDate = max ? parseLocalDate(max) : undefined;

  const fieldId = id ?? name;
  const labelId = `${fieldId}-label`;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label id={labelId} htmlFor={fieldId}>
        {label}
      </Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            aria-labelledby={labelId}
            aria-describedby={error ? `${fieldId}-error` : undefined}
            variant="outline"
            className={cn(
              "w-full justify-start text-left font-normal",
              !date && "text-muted-foreground"
            )}
            aria-required={required}
            aria-invalid={!!error}
          >
            <CalendarIcon className="mr-2 size-4" />
            {date ? formatDate(date) : placeholder}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={date}
            onSelect={(d) => {
              setDate(d);
              setOpen(false);
            }}
            disabled={(d) => {
              if (minDate && d < minDate) return true;
              if (maxDate && d > maxDate) return true;
              return false;
            }}
            initialFocus
          />
        </PopoverContent>
      </Popover>
      <input
        id={fieldId}
        type="hidden"
        name={name}
        value={date ? formatDateISO(date) : ""}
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
