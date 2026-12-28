// Renders the link-preview image (public/og.png, 1200 x 630) from scripts/og-image.svg.
// Run by hand after changing the SVG: node scripts/og-image.mjs (needs fonts: DejaVu Sans).
import sharp from "sharp";
await sharp("scripts/og-image.svg").png({ compressionLevel: 9 }).toFile("public/og.png");
console.log("public/og.png written");
