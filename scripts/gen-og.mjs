import sharp from "sharp";
import { SITE } from "../lib/config.ts";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0b0e1a"/>
      <stop offset="0.45" stop-color="#1a2140"/>
      <stop offset="0.75" stop-color="#59405c"/>
      <stop offset="1" stop-color="#8a5a5a"/>
    </linearGradient>
    <radialGradient id="sun" cx="0.82" cy="0.88" r="0.5">
      <stop offset="0" stop-color="#f5aa8c" stop-opacity="0.75"/>
      <stop offset="0.5" stop-color="#c86e6e" stop-opacity="0.3"/>
      <stop offset="1" stop-color="#784664" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#sky)"/>
  <rect width="1200" height="630" fill="url(#sun)"/>
  <g fill="#ffffff">
    <circle cx="150" cy="90" r="1.6" opacity="0.8"/>
    <circle cx="320" cy="150" r="1.2" opacity="0.6"/>
    <circle cx="520" cy="70" r="1.8" opacity="0.85"/>
    <circle cx="760" cy="120" r="1.1" opacity="0.55"/>
    <circle cx="940" cy="60" r="1.5" opacity="0.75"/>
    <circle cx="1080" cy="180" r="1.2" opacity="0.6"/>
    <circle cx="240" cy="240" r="1.1" opacity="0.5"/>
    <circle cx="640" cy="200" r="1.4" opacity="0.65"/>
  </g>
  <text x="80" y="300" font-family="sans-serif" font-size="104" font-weight="700" fill="#f2ecdf">Duy Lâm</text>
  <text x="82" y="368" font-family="monospace" font-size="44" font-weight="600" fill="#e08a5e">/${SITE.nickname}</text>
  <text x="82" y="450" font-family="sans-serif" font-size="30" fill="#b9c0d8">An toàn thông tin · PWN · Học căng chơi giỏi</text>
  <rect x="82" y="500" width="72" height="5" rx="2.5" fill="#e08a5e"/>
</svg>`;

await sharp(Buffer.from(svg)).jpeg({ quality: 88 }).toFile("public/og.jpg");
console.log("wrote public/og.jpg");
