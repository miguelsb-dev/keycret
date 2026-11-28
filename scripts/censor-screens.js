const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const assets = path.join(
  process.env.USERPROFILE,
  ".cursor",
  "projects",
  "d-PROYECTOS-DEV-CURSOR-KEYCRET",
  "assets"
);
const outDir = path.join(__dirname, "..", "docs", "screenshots");

(async () => {
  fs.mkdirSync(outDir, { recursive: true });

  await sharp(path.join(assets, "image-3fd78887-8ebf-4879-a10b-dd4bd07f0654.png"))
    .png()
    .toFile(path.join(outDir, "01-login.png"));

  // Franjas alineadas a la fila user+pass (bajo el título, antes del ojo)
  const rows = [
    { y: 220, h: 28 },
    { y: 306, h: 28 },
    { y: 393, h: 28 },
    { y: 479, h: 28 },
    { y: 565, h: 28 },
    { y: 648, h: 22 },
  ];

  const overlays = [];
  for (const row of rows) {
    const svg = Buffer.from(
      `<svg width="535" height="${row.h}" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#1c1c1c"/>
      </svg>`
    );
    overlays.push({
      input: await sharp(svg).png().toBuffer(),
      left: 60,
      top: row.y,
    });
  }

  await sharp(path.join(assets, "image-6fb8d325-40df-4e86-a806-f64d8b9eb5fe.png"))
    .composite(overlays)
    .png()
    .toFile(path.join(outDir, "02-vault.png"));

  const checks = [
    [50, 185, 700, 90, "_v1.png"],
    [50, 275, 700, 90, "_v2.png"],
    [50, 365, 700, 90, "_v3.png"],
    [50, 455, 700, 90, "_v4.png"],
    [50, 545, 700, 90, "_v5.png"],
  ];
  for (const [l, t, w, h, n] of checks) {
    await sharp(path.join(outDir, "02-vault.png"))
      .extract({ left: l, top: t, width: w, height: h })
      .toFile(path.join(outDir, n));
  }
  console.log("censored ok");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
