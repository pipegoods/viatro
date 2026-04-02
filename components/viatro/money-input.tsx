"use client";

import { useState, useCallback, useId } from "react";
import { cn } from "@/lib/utils";

/** Formatea un número con separador de miles (formato colombiano: 1.234.567) */
function formatWithThousands(value: number | string): string {
  const num =
    typeof value === "string"
      ? parseInt(value.replace(/\D/g, ""), 10)
      : Math.floor(value);
  if (Number.isNaN(num) || num < 0) return "";
  return num.toLocaleString("es-CO", { maximumFractionDigits: 0 });
}

/** Parsea el valor visual a número entero (solo dígitos) */
function parseToNumber(value: string): number {
  const cleaned = value.replace(/\D/g, "");
  if (!cleaned) return 0;
  return parseInt(cleaned, 10);
}

type MoneyInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "defaultValue" | "onChange"
> & {
  defaultValue?: number | string;
  error?: string;
};

export function MoneyInput({
  name,
  id,
  defaultValue,
  placeholder = "0",
  required,
  min = 0,
  error,
  className,
  ...props
}: MoneyInputProps) {
  const [displayValue, setDisplayValue] = useState(() => {
    if (
      defaultValue === undefined ||
      defaultValue === null ||
      defaultValue === ""
    )
      return "";
    const num =
      typeof defaultValue === "string"
        ? parseToNumber(defaultValue)
        : Math.floor(Number(defaultValue));
    return Number.isNaN(num) || num < 0 ? "" : formatWithThousands(num);
  });
  const [rawValue, setRawValue] = useState(() => {
    if (
      defaultValue === undefined ||
      defaultValue === null ||
      defaultValue === ""
    )
      return "";
    const num =
      typeof defaultValue === "string"
        ? parseToNumber(defaultValue)
        : Math.floor(Number(defaultValue));
    return Number.isNaN(num) || num < 0 ? "" : String(num);
  });
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value;
    const num = parseToNumber(input);
    const formatted =
      num === 0 && !input.replace(/\D/g, "") ? "" : formatWithThousands(num);
    setDisplayValue(formatted);
    setRawValue(num > 0 ? String(num) : "");
  }, []);

  const minNum = typeof min === "number" ? min : (Number(min) ?? 0);
  const handleBlur = useCallback(() => {
    if (rawValue && minNum > 0 && parseInt(rawValue, 10) < minNum) {
      const formatted = formatWithThousands(minNum);
      setDisplayValue(formatted);
      setRawValue(String(minNum));
    }
  }, [rawValue, minNum]);

  return (
    <div className="relative">
      <input
        type="hidden"
        name={name}
        value={rawValue}
        required={required}
        readOnly
        tabIndex={-1}
        aria-hidden
      />
      <input
        {...props}
        id={inputId}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className={cn(
          "flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20",
          className
        )}
      />
      {error && (
        <p
          id={`${inputId}-error`}
          role="alert"
          className="mt-1 text-xs text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}
