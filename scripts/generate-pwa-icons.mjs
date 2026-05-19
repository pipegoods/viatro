/**
 * Genera iconos PWA desde public/pulpo-vector.svg
 * Referencia: https://web.dev/articles/add-manifest#icons
 * Maskable safe zone: ~80% central (usamos ~58% del canvas para el pulpo)
 */
import { readFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const svgPath = join(root, "public/pulpo-vector.svg");
const outDir = join(root, "public/pwa");
const appDir = join(root, "app");

const BG = "#FFF4F2";
const CORAL = "#FF8A7A";

const svg = readFileSync(svgPath);

/** @param {number} size @param {number} scaleRatio fracción del lado para el artwork (centrado) */
async function renderIcon(size, scaleRatio) {
  const artSize = Math.max(1, Math.round(size * scaleRatio));
  const art = await sharp(svg)
    .resize(artSize, artSize, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: BG,
    },
  }).composite([{ input: art, gravity: "center" }]);
}

/** Icono maskable: más padding + fondo coral para contraste en launchers */
async function renderMaskable(size) {
  const artSize = Math.round(size * 0.52);
  const art = await sharp(svg)
    .resize(artSize, artSize, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: CORAL,
    },
  }).composite([{ input: art, gravity: "center" }]);
}

const sizes = [
  { name: "icon-16.png", size: 16, ratio: 0.82 },
  { name: "icon-32.png", size: 32, ratio: 0.82 },
  { name: "icon-48.png", size: 48, ratio: 0.8 },
  { name: "icon-72.png", size: 72, ratio: 0.8 },
  { name: "icon-96.png", size: 96, ratio: 0.78 },
  { name: "icon-128.png", size: 128, ratio: 0.78 },
  { name: "icon-144.png", size: 144, ratio: 0.76 },
  { name: "icon-152.png", size: 152, ratio: 0.76 },
  { name: "icon-180.png", size: 180, ratio: 0.76 },
  { name: "icon-192.png", size: 192, ratio: 0.76 },
  { name: "icon-384.png", size: 384, ratio: 0.74 },
  { name: "icon-512.png", size: 512, ratio: 0.74 },
];

await mkdir(outDir, { recursive: true });

for (const { name, size, ratio } of sizes) {
  const out = join(outDir, name);
  const pipeline = await renderIcon(size, ratio);
  await pipeline.png().toFile(out);
  console.log(`✓ public/pwa/${name}`);
}

const maskable = await renderMaskable(512);
await maskable.png().toFile(join(outDir, "maskable-512.png"));
console.log("✓ public/pwa/maskable-512.png");

const appIcon = await renderIcon(512, 0.74);
await appIcon.png().toFile(join(appDir, "icon.png"));
console.log("✓ app/icon.png");

const appleIcon = await renderIcon(180, 0.76);
await appleIcon.png().toFile(join(appDir, "apple-icon.png"));
console.log("✓ app/apple-icon.png");

console.log("\nListo. Manifest en app/manifest.ts referencia public/pwa/*.png");
