"use client";

import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/** Radix Select no permite value="" en SelectItem; usamos un sentinel interno */
const EMPTY_SENTINEL = "__empty__";

type FormSelectOption<T extends string = string> = {
  value: T;
  label: string;
};

type FormSelectProps<T extends string = string> = {
  id?: string;
  name: string;
  label: string;
  options: FormSelectOption<T>[];
  defaultValue?: string;
  placeholder?: string;
  required?: boolean;
  error?: string;
  className?: string;
  /** Para selects que requieren placeholder (ej. ciudad) */
  allowEmpty?: boolean;
};

export function FormSelect<T extends string = string>({
  id,
  name,
  label,
  options,
  defaultValue,
  placeholder = "Selecciona una opción",
  required,
  error,
  className,
  allowEmpty = false,
}: FormSelectProps<T>) {
  const [value, setValue] = React.useState<string>(() => {
    const raw = defaultValue ?? (allowEmpty ? "" : (options[0]?.value ?? ""));
    return raw === "" && allowEmpty ? EMPTY_SENTINEL : raw;
  });
  const fieldId = id ?? name;

  /** Enviamos "" al form cuando está en placeholder (para required y server) */
  const formValue = value === EMPTY_SENTINEL ? "" : value;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={fieldId}>{label}</Label>
      <input
        type="hidden"
        name={name}
        value={formValue}
        required={required}
        aria-hidden
      />
      <Select
        value={value === EMPTY_SENTINEL ? undefined : value}
        onValueChange={(v) => setValue(v ?? EMPTY_SENTINEL)}
        required={required}
      >
        <SelectTrigger
          id={fieldId}
          className={cn(
            "w-full",
            error && "border-destructive focus-visible:ring-destructive/20"
          )}
          aria-invalid={!!error}
          aria-describedby={error ? `${fieldId}-error` : undefined}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {allowEmpty && (
            <SelectItem value={EMPTY_SENTINEL}>{placeholder}</SelectItem>
          )}
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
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
