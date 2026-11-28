const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const toIco = require("to-ico");

const outDir = path.join(__dirname, "..", "build");

/** K dorada plana, legible en 16–256 px */
function svgFor(size) {
  const radius = Math.max(3, Math.round(size * 0.22));
  const fontSize = Math.round(size * 0.66);
  return Buffer.from(`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${radius}" ry="${radius}" fill="#0a0a0a"/>
  <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle"
    font-family="Georgia, 'Times New Roman', serif" font-weight="700"
    font-size="${fontSize}" fill="#c9a66a">K</text>
</svg>`);
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const sizes = [16, 24, 32, 48, 64, 128, 256];
  const bufs = [];
  for (const s of sizes) {
    bufs.push(await sharp(svgFor(s)).png().toBuffer());
  }
  await sharp(svgFor(512)).png().toFile(path.join(outDir, "icon.png"));
  fs.writeFileSync(path.join(outDir, "icon.ico"), await toIco(bufs));
  console.log("rounded icon ready");
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
