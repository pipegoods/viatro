"use client";

import * as React from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileImage, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type FileUploadProps = {
  name: string;
  accept?: Record<string, string[]>;
  maxSize?: number;
  maxFiles?: number;
  value?: File | null;
  onChange?: (file: File | null) => void;
  disabled?: boolean;
  error?: string;
  label?: string;
  className?: string;
  id?: string;
  emptyDragLabel?: string;
  emptyHint?: string;
};

const DEFAULT_ACCEPT = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/gif": [".gif"],
  "image/webp": [".webp"],
  "application/pdf": [".pdf"],
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileUpload({
  name,
  accept = DEFAULT_ACCEPT,
  maxSize = 10 * 1024 * 1024,
  maxFiles = 1,
  value,
  onChange,
  disabled,
  error,
  label,
  className,
  id,
  emptyDragLabel = "Arrastra un archivo o haz clic para seleccionar",
  emptyHint,
}: FileUploadProps) {
  const [file, setFile] = React.useState<File | null>(value ?? null);
  const [rejectError, setRejectError] = React.useState<string | null>(null);
  const hiddenInputRef = React.useRef<HTMLInputElement>(null);
  const fieldId = id ?? name;

  const currentFile = value ?? file;

  const onDrop = React.useCallback(
    (
      acceptedFiles: File[],
      fileRejections: { errors: readonly { message: string }[] }[]
    ) => {
      setRejectError(null);
      if (fileRejections.length > 0) {
        const msg = fileRejections[0].errors[0]?.message ?? "Archivo no válido";
        setRejectError(msg);
        if (hiddenInputRef.current) {
          hiddenInputRef.current.files = new DataTransfer().files;
        }
        setFile(null);
        onChange?.(null);
        return;
      }
      const f = acceptedFiles[0] ?? null;
      setFile(f);
      onChange?.(f);
      if (hiddenInputRef.current) {
        const dt = new DataTransfer();
        if (f) dt.items.add(f);
        hiddenInputRef.current.files = dt.files;
      }
    },
    [onChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxSize,
    maxFiles,
    disabled,
    multiple: maxFiles > 1,
    noClick: false,
    noKeyboard: false,
  });

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    setRejectError(null);
    onChange?.(null);
    if (hiddenInputRef.current) {
      hiddenInputRef.current.files = new DataTransfer().files;
    }
  };

  const inputProps = getInputProps();

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && <Label htmlFor={fieldId}>{label}</Label>}
      {/* Input oculto para form submit - react-dropzone no envía el file por defecto */}
      <input
        ref={hiddenInputRef}
        type="file"
        name={name}
        id={fieldId}
        accept="image/jpeg,image/png,image/gif,image/webp,application/pdf"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const f = e.target.files?.[0] ?? null;
          setFile(f);
          onChange?.(f);
        }}
      />
      <div
        {...getRootProps()}
        aria-invalid={!!error || !!rejectError}
        aria-describedby={error || rejectError ? `${fieldId}-error` : undefined}
        className={cn(
          "flex min-h-[100px] cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 transition-colors",
          "border-input bg-muted/30 hover:border-primary/50 hover:bg-muted/50",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none",
          "disabled:cursor-not-allowed disabled:opacity-50",
          isDragActive && "border-primary bg-primary/5",
          error && "border-destructive",
          currentFile && "py-4"
        )}
      >
        <input {...inputProps} style={{ opacity: 0, position: "absolute" }} />
        {currentFile ? (
          <div className="flex w-full items-center justify-between gap-2 rounded-md bg-background/80 px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <FileImage className="size-4 shrink-0 text-muted-foreground" />
              <span
                className="truncate text-sm font-medium"
                title={currentFile.name}
              >
                {currentFile.name}
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {formatBytes(currentFile.size)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleRemove}
              className="shrink-0 rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              aria-label="Quitar archivo"
            >
              <X className="size-4" />
            </button>
          </div>
        ) : (
          <>
            <Upload className="size-8 text-muted-foreground" />
            <p className="text-center text-sm text-muted-foreground">
              {isDragActive ? "Suelta el archivo aquí" : emptyDragLabel}
            </p>
            <p className="text-xs text-muted-foreground/70">
              {emptyHint ??
                `Imagen o PDF (factura, recibo, captura…), máximo ${formatBytes(maxSize)}`}
            </p>
          </>
        )}
      </div>
      {(error || rejectError) && (
        <p
          id={`${fieldId}-error`}
          className="text-xs text-destructive"
          role="alert"
        >
          {error ?? rejectError}
        </p>
      )}
    </div>
  );
}
