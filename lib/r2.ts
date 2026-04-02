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

const MAX_SIZE_BYTES = 10 * 1024 * 1024;

const MAGIC_BYTES: [number[], string][] = [
  [[0xff, 0xd8, 0xff], "image/jpeg"],
  [[0x89, 0x50, 0x4e, 0x47], "image/png"],
  [[0x47, 0x49, 0x46, 0x38], "image/gif"],
  [[0x52, 0x49, 0x46, 0x46], "image/webp"],
  [[0x25, 0x50, 0x44, 0x46], "application/pdf"],
];

type UploadAttachmentResult =
  | { ok: true; url: string }
  | { ok: false; error: string };

function getExtensionFromType(mimeType: string): string {
  switch (mimeType) {
    case "image/jpeg":
    case "image/jpg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/gif":
      return "gif";
    case "image/webp":
      return "webp";
    case "application/pdf":
      return "pdf";
    default:
      return "bin";
  }
}

function verifyMagicBytes(buffer: Buffer, expectedType: string): boolean {
  const entry = MAGIC_BYTES.find(([, type]) => type === expectedType);
  if (!entry) return false;
  const [signature] = entry;
  if (buffer.length < signature.length) return false;
  return signature.every((byte, i) => buffer[i] === byte);
}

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

  const buffer = Buffer.from(await file.arrayBuffer());

  if (!verifyMagicBytes(buffer, file.type)) {
    return {
      ok: false,
      error: "El tipo de archivo no coincide con su contenido",
    };
  }

  const ext = getExtensionFromType(file.type);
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
    await client.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: buffer,
        ContentType: file.type,
        ContentDisposition: "attachment",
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

export async function deleteAttachmentFromR2(
  url: string
): Promise<{ ok: true } | { ok: false; error: string }> {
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
    return { ok: false, error: "Configuración incompleta" };
  }

  const base = publicBaseUrl.replace(/\/$/, "");
  const key = url.replace(`${base}/`, "");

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
    await client.send(
      new (await import("@aws-sdk/client-s3")).DeleteObjectCommand({
        Bucket: bucketName,
        Key: key,
      })
    );
    return { ok: true };
  } catch (err) {
    console.error("R2 delete error:", err);
    return { ok: false, error: "No se pudo eliminar el archivo" };
  }
}
