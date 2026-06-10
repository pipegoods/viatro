"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  MOVEMENT_SORT_OPTIONS,
  type MovementSortKey,
} from "@/features/movements/sort";

type MovementSortSelectProps = {
  value: MovementSortKey;
  onChange: (value: MovementSortKey) => void;
  id?: string;
  className?: string;
};

export function MovementSortSelect({
  value,
  onChange,
  id = "movement-sort",
  className,
}: MovementSortSelectProps) {
  return (
    <div className={className}>
      <Label htmlFor={id} className="sr-only">
        Ordenar movimientos
      </Label>
      <Select
        value={value}
        onValueChange={(next) => onChange(next as MovementSortKey)}
      >
        <SelectTrigger id={id} className="h-9 w-full min-w-46 sm:w-52">
          <SelectValue placeholder="Ordenar por" />
        </SelectTrigger>
        <SelectContent align="end">
          {MOVEMENT_SORT_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
