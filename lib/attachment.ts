export type AttachmentKind = "image" | "pdf" | "unknown";

export function getAttachmentKind(url: string): AttachmentKind {
  const path = url.split("?")[0]?.toLowerCase() ?? "";
  if (/\.(jpe?g|png|gif|webp)$/.test(path)) return "image";
  if (path.endsWith(".pdf")) return "pdf";
  return "unknown";
}

export function isImageAttachment(url: string): boolean {
  return getAttachmentKind(url) === "image";
}
