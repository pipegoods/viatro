"use client";

import { useState, useCallback } from "react";
import { X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type CitiesFieldProps = {
  name: string;
  id?: string;
  label?: string;
  defaultValue?: string;
  required?: boolean;
  error?: string;
  placeholder?: string;
  className?: string;
};

function parseCities(value: string | undefined): string[] {
  if (!value || typeof value !== "string") return [];
  return value
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);
}

export function CitiesField({
  name,
  id,
  label = "Ciudades",
  defaultValue,
  required,
  error,
  placeholder = "Escribe una ciudad y pulsa Enter o Añadir",
  className,
}: CitiesFieldProps) {
  const [cities, setCities] = useState<string[]>(() =>
    parseCities(defaultValue)
  );
  const [inputValue, setInputValue] = useState("");

  const addCity = useCallback(() => {
    const city = inputValue.trim();
    if (!city) return;
    setCities((prev) =>
      prev.some((c) => c.toLowerCase() === city.toLowerCase())
        ? prev
        : [...prev, city]
    );
    setInputValue("");
  }, [inputValue]);

  const removeCity = useCallback((index: number) => {
    setCities((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" || e.key === ",") {
        e.preventDefault();
        addCity();
      }
    },
    [addCity]
  );

  const fieldId = id ?? name;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <Label htmlFor={fieldId}>
          {label}
          {required && " *"}
        </Label>
      )}
      <input type="hidden" name={name} value={cities.join(", ")} />
      <div className="flex min-h-10 flex-wrap gap-2 rounded-md border border-input bg-background px-3 py-2 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
        {cities.map((city, index) => (
          <span
            key={city}
            className="inline-flex items-center gap-1 rounded-md bg-secondary py-0.5 pr-1 pl-2 text-sm text-secondary-foreground"
          >
            {city}
            <button
              type="button"
              onClick={() => removeCity(index)}
              className="rounded p-0.5 hover:bg-muted focus:ring-2 focus:ring-ring focus:outline-none"
              aria-label={`Quitar ${city}`}
            >
              <X className="size-3.5" />
            </button>
          </span>
        ))}
        <input
          id={fieldId}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={cities.length === 0 ? placeholder : "Otra ciudad…"}
          className="min-w-[120px] flex-1 border-0 bg-transparent px-0 py-1 text-sm outline-none placeholder:text-muted-foreground"
          aria-invalid={!!error}
          aria-describedby={error ? `${fieldId}-error` : undefined}
        />
      </div>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addCity}
          disabled={!inputValue.trim()}
        >
          Añadir ciudad
        </Button>
      </div>
      {error && (
        <p id={`${fieldId}-error`} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
