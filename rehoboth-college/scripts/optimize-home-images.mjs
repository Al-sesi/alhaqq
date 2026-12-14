// Prepare neutral, generic campus images and brand assets.
// Run: node scripts/optimize-home-images.mjs
import sharp from "sharp";
import { mkdir, copyFile } from "node:fs/promises";
import path from "node:path";

const SRC = "C:/Users/HomePC/Documents/Qoder/2026-10-29/d34091f2/vibe_images";
const OUT = path.resolve("public/images/home");

const images = [
  ["placeholder-classroom_1795239390304_d5d461ef.png", "classroom"],
  ["placeholder-library_1795239418650_f826618d.png", "library"],
  ["placeholder-laboratory_1795239590235_1dd140cc.png", "laboratory"],
  ["placeholder-sports-field_1795239616495_ac58e3c6.png", "sports-field"],
  ["placeholder-campus_1795239305675_4a118e0c.png", "campus-courtyard"],
  ["placeholder-hall_1795239339579_8fbaac47.png", "assembly-hall"],
];

await mkdir(OUT, { recursive: true });

for (const [file, name] of images) {
  const input = path.join(SRC, file);
  const img = sharp(input);
  const meta = await img.metadata();
  const width = Math.min(meta.width ?? 1200, 1200);
  await img
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(path.join(OUT, `${name}.webp`));
  await img
    .resize({ width, withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(OUT, `${name}.jpg`));
  console.log(`${name}: ${meta.width}x${meta.height} -> ${width}w`);
}

// Open Graph image (1200×630) from the campus photo.
await sharp(path.join(SRC, "placeholder-campus_1795239305675_4a118e0c.png"))
  .resize({ width: 1200, height: 630, fit: "cover", position: "centre" })
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(path.resolve("public/images/og.jpg"));

// Apple touch icon from the SVG emblem.
await sharp(path.resolve("public/images/school-mark.svg"), { density: 600 })
  .resize(180, 180)
  .png()
  .toFile(path.resolve("src/app/apple-icon.png"));

// Keep a copy of the mark beside the source SVG for convenience.
await copyFile(
  path.resolve("public/images/school-mark.svg"),
  path.resolve("src/app/icon.svg"),
);
console.log("done");
