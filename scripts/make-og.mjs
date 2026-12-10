// Draws public/og.png (1200 x 630), the image shown when a page is shared. Run with `npm run og`.
// The QR code on it is made by the site's own library and opens the site.
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { encode, geometry } from '../src/lib/qr.js';

const code = encode('https://qr.vivekbhange.tech', 'M');
const g = geometry(code, { margin: 2, style: 'rounded' });
const side = 420, x = 700, y = 105;
const font = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#f7f5f0"/>
  <rect x="0" y="0" width="1200" height="10" fill="#6d3fd6"/>
  <text x="80" y="210" font-family="${font}" font-size="74" font-weight="700" fill="#17171a" letter-spacing="-2">QR Code</text>
  <text x="80" y="295" font-family="${font}" font-size="74" font-weight="700" fill="#17171a" letter-spacing="-2">Generator</text>
  <text x="80" y="370" font-family="${font}" font-size="32" fill="#45454d">Never expires. No tracking redirect.</text>
  <text x="80" y="414" font-family="${font}" font-size="32" fill="#45454d">Free, and nothing is uploaded.</text>
  <text x="80" y="520" font-family="${font}" font-size="28" font-weight="600" fill="#6d3fd6">qr.vivekbhange.tech</text>
  <rect x="${x - 14}" y="${y - 14}" width="${side + 28}" height="${side + 28}" rx="28" fill="#ffffff" stroke="#e2ded3" stroke-width="2"/>
  <g transform="translate(${x} ${y}) scale(${side / g.dim})"><path fill="#17171a" fill-rule="evenodd" d="${g.d}"/></g>
</svg>`;

const out = fileURLToPath(new URL('../public/og.png', import.meta.url));
await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(out);
console.log('Wrote', out);
