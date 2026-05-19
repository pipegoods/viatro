"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { AttachmentPreview } from "@/components/viatro/attachment-preview";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AttachmentLightboxProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  url: string | null;
  title?: string;
};

export function AttachmentLightbox({
  open,
  onOpenChange,
  url,
  title = "Comprobante",
}: AttachmentLightboxProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKeyDown);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prev;
    };
  }, [open, onOpenChange]);

  if (!open || !url || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-black/90 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="flex shrink-0 items-center justify-between gap-4 pb-3">
        <p className="text-sm font-medium text-white">{title}</p>
        <Button
          type="button"
          variant="secondary"
          size="icon"
          className="shrink-0"
          onClick={() => onOpenChange(false)}
          aria-label="Cerrar"
        >
          <X className="size-4" />
        </Button>
      </div>
      <div
        className="flex min-h-0 flex-1 items-center justify-center"
        onClick={() => onOpenChange(false)}
      >
        <div
          className={cn("w-full max-w-4xl")}
          onClick={(e) => e.stopPropagation()}
        >
          <AttachmentPreview url={url} variant="full" showActions alt={title} />
        </div>
      </div>
    </div>,
    document.body
  );
}
