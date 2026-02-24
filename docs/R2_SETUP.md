# Cloudflare R2 — Configuración de adjuntos

Los comprobantes (imágenes o PDF) se almacenan en Cloudflare R2.

## 1. Crear bucket en Cloudflare

1. Entra a [Cloudflare Dashboard](https://dash.cloudflare.com) → R2 Object Storage
2. Crea un bucket (ej. `viatro-attachments`)
3. En **Settings** → **Public access**: habilita acceso público
4. Cloudflare te dará una URL pública (ej. `https://pub-xxx.r2.dev`)

## 2. Crear credenciales API

1. En R2 → **Overview** → **Manage R2 API Tokens**
2. Crea un token con permisos de lectura/escritura en el bucket
3. Anota: **Access Key ID**, **Secret Access Key**
4. El **Account ID** está en la URL del dashboard o en Overview

## 3. Variables de entorno

Añade a `.env.local`:

```
R2_ACCOUNT_ID=tu_account_id
R2_ACCESS_KEY_ID=tu_access_key
R2_SECRET_ACCESS_KEY=tu_secret_key
R2_BUCKET_NAME=viatro-attachments
R2_PUBLIC_URL=https://pub-xxx.r2.dev
```

## Formatos soportados

- Imágenes: JPEG, PNG, GIF, WebP
- Documentos: PDF
- Tamaño máximo: 10 MB

## Error "SignatureDoesNotMatch"

1. **Regenera el token API** en R2 → Manage R2 API Tokens. El Secret Access Key solo se muestra una vez al crearlo.
2. **Verifica que no haya espacios** al inicio o final en `.env`. El código hace trim automático, pero revisa.
3. **R2_ACCOUNT_ID** debe ser tu Account ID de Cloudflare (32 caracteres hex), no el nombre del bucket. Lo encuentras en la URL del dashboard: `dash.cloudflare.com/<ACCOUNT_ID>/`.
4. **Reinicia el servidor** tras cambiar variables de entorno.
