import QRCode from "qrcode";
import { writeFileSync } from "fs";

const PAYLOAD =
  "00020101021138570010A00000072701270006970422011330016668889990208QRIBFTTA53037045802VN6304ad92";
const INK = "#7c3a1c";
const BG = "#fffaf2";
const QUIET = 4;
const R = 0.32;

const qr = QRCode.create(PAYLOAD, { errorCorrectionLevel: "H" });
const size = qr.modules.size;

let rects = "";
for (let y = 0; y < size; y++) {
  for (let x = 0; x < size; x++) {
    if (!qr.modules.get(x, y)) continue;
    const inFinder =
      (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);
    if (inFinder) continue;
    rects += `<rect x="${x + QUIET}" y="${y + QUIET}" width="1" height="1" rx="${R}"/>`;
  }
}

function finder(x, y) {
  return `<g transform="translate(${x + QUIET} ${y + QUIET})"><rect width="7" height="7" rx="2" fill="${INK}"/><rect x="1" y="1" width="5" height="5" rx="1.2" fill="${BG}"/><rect x="2" y="2" width="3" height="3" rx="0.9" fill="${INK}"/></g>`;
}

const total = size + QUIET * 2;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}"><rect width="${total}" height="${total}" rx="${(total * 0.04).toFixed(1)}" fill="${BG}"/>${finder(0, 0)}${finder(size - 7, 0)}${finder(0, size - 7)}<g fill="${INK}">${rects}</g></svg>`;

writeFileSync("public/qr-ung-ho.svg", svg);
console.log("wrote public/qr-ung-ho.svg | modules:", size);
