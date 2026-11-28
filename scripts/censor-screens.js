const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const assetsSrc = path.join(
  process.env.USERPROFILE,
  ".cursor",
  "projects",
  "d-PROYECTOS-DEV-CURSOR-KEYCRET",
  "assets"
);
const outDir = path.join(__dirname, "..", "docs", "screenshots");

async function redact(input, output, rects) {
  const img = sharp(input);
  const meta = await img.metadata();
  const overlays = [];
  for (const r of rects) {
    const svg = Buffer.from(
      `<svg width="${r.w}" height="${r.h}" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" rx="3" ry="3" fill="#1a1814"/>
        <rect width="100%" height="100%" rx="3" ry="3" fill="#c9a66a" fill-opacity="0.14"/>
        <text x="50%" y="55%" text-anchor="middle" dominant-baseline="middle"
          font-family="Segoe UI, Arial, sans-serif" font-size="${Math.max(10, Math.floor(r.h * 0.45))}"
          fill="#c4b49a" letter-spacing="2">••••••••</text>
      </svg>`
    );
    overlays.push({
      input: await sharp(svg).png().toBuffer(),
      left: Math.max(0, Math.min(r.x, meta.width - r.w)),
      top: Math.max(0, Math.min(r.y, meta.height - r.h)),
    });
  }
  await sharp(input).composite(overlays).png().toFile(output);
  console.log("wrote", output, meta.width + "x" + meta.height);
}

(async () => {
  fs.mkdirSync(outDir, { recursive: true });

  // Login screen — no PII, copy as-is (light polish only)
  const loginSrc = path.join(assetsSrc, "image-3fd78887-8ebf-4879-a10b-dd4bd07f0654.png");
  await sharp(loginSrc).png().toFile(path.join(outDir, "01-login.png"));

  // Vault list — redact usernames/emails (and pass blur area for safety)
  const vaultSrc = path.join(assetsSrc, "image-6fb8d325-40df-4e86-a806-f64d8b9eb5fe.png");
  // Approximate rows under each entry title (1024x710)
  const userRects = [
    { x: 60, y: 228, w: 220, h: 22 }, // Miguel
    { x: 60, y: 318, w: 280, h: 22 }, // GAME email
    { x: 60, y: 408, w: 260, h: 22 }, // GitHub email
    { x: 60, y: 498, w: 300, h: 22 }, // GOOGLE email 1
    { x: 60, y: 588, w: 300, h: 22 }, // GOOGLE email 2
    { x: 60, y: 678, w: 180, h: 22 }, // WiFi user (partial)
  ];
  const passRects = [
    { x: 420, y: 222, w: 160, h: 28 },
    { x: 420, y: 312, w: 160, h: 28 },
    { x: 420, y: 402, w: 160, h: 28 },
    { x: 420, y: 492, w: 160, h: 28 },
    { x: 420, y: 582, w: 160, h: 28 },
  ];
  await redact(vaultSrc, path.join(outDir, "02-vault.png"), [...userRects, ...passRects]);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
