import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
  "application/pdf",
] as const;

const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

type UploadAttachmentResult =
  | { ok: true; url: string }
  | { ok: false; error: string };

export async function uploadAttachmentToR2(
  file: File
): Promise<UploadAttachmentResult> {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucketName = process.env.R2_BUCKET_NAME;
  const publicBaseUrl = process.env.R2_PUBLIC_URL;

  if (
    !accountId ||
    !accessKeyId ||
    !secretAccessKey ||
    !bucketName ||
    !publicBaseUrl
  ) {
    return {
      ok: false,
      error: "Configuración de almacenamiento incompleta",
    };
  }

  if (!ALLOWED_TYPES.includes(file.type as (typeof ALLOWED_TYPES)[number])) {
    return {
      ok: false,
      error: "Solo se permiten imágenes (JPEG, PNG, GIF, WebP) o PDF",
    };
  }

  if (file.size > MAX_SIZE_BYTES) {
    return {
      ok: false,
      error: "El archivo no puede superar 10 MB",
    };
  }

  const ext =
    file.type === "application/pdf"
      ? "pdf"
      : (file.name.split(".").pop() ?? "bin");
  const key = `attachments/${randomUUID()}.${ext}`;

  const client = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: accessKeyId.trim(),
      secretAccessKey: secretAccessKey.trim(),
    },
    forcePathStyle: true,
  });

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    await client.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: buffer,
        ContentType: file.type,
      })
    );

    const base = publicBaseUrl.replace(/\/$/, "");
    const url = `${base}/${key}`;
    return { ok: true, url };
  } catch (err) {
    console.error("R2 upload error:", err);
    return {
      ok: false,
      error: "No se pudo subir el archivo. Intenta de nuevo.",
    };
  }
}
