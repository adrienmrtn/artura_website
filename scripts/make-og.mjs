// Builds public/og-default.jpg (1200x630) from The Starry Night. Needs the Figtree font installed
// on the machine (the TTF files ship with the app). Run: node scripts/make-og.mjs
import sharp from 'sharp';

const W = 1200, H = 630;
const art = await sharp('public/img/starry-night-hd.webp').resize(W, H, { fit: 'cover', position: 'centre' }).toBuffer();
const icon = await sharp('public/img/icon-192.png').resize(72, 72).png().toBuffer();
const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <rect x="48" y="${H - 252}" width="640" height="204" rx="28" fill="#ffffff"/>
  <text x="168" y="${H - 186}" font-family="Figtree" font-weight="700" font-size="44" fill="#2D2C2B" letter-spacing="-1">Artura</text>
  <text x="80" y="${H - 122}" font-family="Figtree" font-weight="700" font-size="34" fill="#2D2C2B" letter-spacing="-0.5">Learn art history,</text>
  <text x="80" y="${H - 80}" font-family="Figtree" font-weight="700" font-size="34" fill="#2D2C2B" letter-spacing="-0.5">one masterpiece a day.</text>
</svg>`;
await sharp(art)
  .composite([
    { input: Buffer.from(svg), top: 0, left: 0 },
    { input: icon, top: H - 232, left: 80 },
  ])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile('public/og-default.jpg');
console.log('public/og-default.jpg written');
