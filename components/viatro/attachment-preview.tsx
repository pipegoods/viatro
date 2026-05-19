"use client";

import { useState } from "react";
import { FileText, ExternalLink, Maximize2, ImageOff } from "lucide-react";
import { getAttachmentKind } from "@/lib/attachment";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

type AttachmentPreviewProps = {
  url: string;
  alt?: string;
  variant?: "compact" | "card" | "full";
  className?: string;
  onExpand?: () => void;
  showActions?: boolean;
};

export function AttachmentPreview({
  url,
  alt = "Comprobante del movimiento",
  variant = "card",
  className,
  onExpand,
  showActions = variant !== "compact",
}: AttachmentPreviewProps) {
  const kind = getAttachmentKind(url);
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  if (variant === "compact") {
    if (kind !== "image" || imageError) {
      return (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted",
            className
          )}
          title="Ver comprobante"
          onClick={(e) => e.stopPropagation()}
        >
          <FileText className="size-4 text-muted-foreground" />
        </a>
      );
    }

    return (
      <button
        type="button"
        className={cn(
          "relative size-10 shrink-0 overflow-hidden rounded-lg border border-border bg-muted",
          className
        )}
        title="Ver comprobante"
        onClick={(e) => {
          e.stopPropagation();
          onExpand?.();
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt={alt}
          className="size-full object-cover"
          onError={() => setImageError(true)}
        />
      </button>
    );
  }

  const frameClass = cn(
    "relative overflow-hidden rounded-xl border border-border bg-muted/40",
    variant === "full" ? "max-h-[min(85vh,900px)] w-full" : "max-h-64 w-full",
    className
  );

  const renderContent = () => {
    if (kind === "image" && !imageError) {
      return (
        <>
          {!imageLoaded && (
            <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt={alt}
            className={cn(
              "mx-auto max-h-[min(85vh,520px)] w-full object-contain",
              !imageLoaded && "opacity-0"
            )}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
          />
        </>
      );
    }

    if (kind === "pdf") {
      return <iframe src={url} title={alt} className="h-64 w-full bg-white" />;
    }

    return (
      <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
        <ImageOff className="size-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          No se pudo mostrar el comprobante. Puedes abrirlo o descargarlo.
        </p>
      </div>
    );
  };

  return (
    <div className={frameClass}>
      {renderContent()}
      {showActions && (
        <div className="flex flex-wrap gap-2 border-t border-border bg-card/90 p-2">
          {onExpand &&
            variant !== "full" &&
            (kind === "image" || kind === "pdf") && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onExpand}
              >
                <Maximize2 className="size-3.5" />
                Pantalla completa
              </Button>
            )}
          <Button type="button" variant="outline" size="sm" asChild>
            <a href={url} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-3.5" />
              Abrir
            </a>
          </Button>
          <Button type="button" variant="outline" size="sm" asChild>
            <a href={url} download>
              Descargar comprobante
            </a>
          </Button>
        </div>
      )}
    </div>
  );
}
