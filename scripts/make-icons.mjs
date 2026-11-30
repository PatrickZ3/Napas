// Builds every app icon from the one master logo, assets/logo.svg.
// Run with: npm run icons
//
// Files it makes, and who uses them:
// - app/icon.svg              browser tab icon (rounded corners, since browsers don't round them)
// - app/apple-icon.png        iPhone home screen icon, 180×180 (Next.js adds the <link> tag for us)
// - public/icon-192.png       Android / web app manifest
// - public/icon-512.png       Android / web app manifest, and install screens
// - public/icon-maskable-512.png  Android "maskable" icon: the logo shrunk into the middle "safe zone",
//                             so Android can crop it into a circle without cutting off the wind lines
// - app/opengraph-image.png   1200×630 link preview (LinkedIn, email, chat)

import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const logo = await readFile("assets/logo.svg", "utf8");

// 1. Browser tab icon: same logo, with rounded corners.
const rounded = logo
  .replace(/<!--[\s\S]*?-->\s*/, "")
  .replace('<rect width="100" height="100"', '<rect width="100" height="100" rx="22"');
await writeFile("app/icon.svg", rounded);

// 2. Square PNGs at each size.
async function png(size, file) {
  await sharp(Buffer.from(logo)).resize(size, size).png().toFile(file);
  console.log(`made ${file} (${size}×${size})`);
}
await png(180, "app/apple-icon.png");
await png(192, "public/icon-192.png");
await png(512, "public/icon-512.png");

// 3. Maskable icon: the full gradient background, with the wind lines shrunk to 75%
//    around the center so they stay inside Android's circular "safe zone".
const maskable = logo.replace(
  '<g stroke="#FFFFFF"',
  '<g transform="translate(12.5 12.5) scale(0.75)" stroke="#FFFFFF"',
);
await sharp(Buffer.from(maskable)).resize(512, 512).png().toFile("public/icon-maskable-512.png");
console.log("made public/icon-maskable-512.png (512×512, maskable)");

// 4. Link preview image (1200×630): shown when the Napas link is shared on LinkedIn,
//    in an email or chat. Next.js adds the <meta property="og:image"> tags for us.
const lines = logo.match(/<g stroke="#FFFFFF"[\s\S]*?<\/g>/)[0];
const preview = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2A7F64"/>
      <stop offset="1" stop-color="#2B6FA3"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <!-- The logo's wind lines, large, on the left -->
  <g transform="translate(90 135) scale(3.6)">${lines}</g>
  <g font-family="Helvetica Neue, Helvetica, Arial, sans-serif" fill="#FFFFFF">
    <text x="520" y="285" font-size="120" font-weight="700" letter-spacing="-3">Napas</text>
    <text x="524" y="355" font-size="40">breathe easy</text>
    <text x="524" y="450" font-size="34" fill-opacity="0.95">Air quality where you are,</text>
    <text x="524" y="498" font-size="34" fill-opacity="0.95">and whether you need a mask.</text>
  </g>
</svg>`;
await sharp(Buffer.from(preview)).png().toFile("app/opengraph-image.png");
console.log("made app/opengraph-image.png (1200×630)");
