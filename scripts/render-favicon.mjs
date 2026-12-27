// The mark in the browser tab: AI in the lit cells of the nameplate, on a 16 x 16 grid so that one cell is one pixel at 16 px.
// Writes the tab icon, the iPhone touch icon and the publisher logo that search engines read. Generated files are committed.
// The installed app and the iOS and Android apps keep the gold b (scripts/render-brand.mjs).
// Run with the optional local `sharp` package.
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const file = name => fileURLToPath(new URL(`../public/${name}`, import.meta.url));
const CELLS = [
  '...##....##',
  '...##....##',
  '..####...##',
  '..#..#...##',
  '.##..##..##',
  '.######..##',
  '.######..##',
  '##....##.##',
  '##....##.##',
  '##....##.##',
];
// The nameplate's four lights (NIGHT in src/components/editions/Nameplate.tsx), top to bottom.
const LIGHTS = ['#ff7a5e', '#ffd23e', '#5fdc96', '#6cc3ff'];
const left = (16 - CELLS[0].length) / 2 - 0.5, top = (16 - CELLS.length) / 2;
const colour = row => LIGHTS[Math.floor((row / CELLS.length) * LIGHTS.length)];
const mark = (radius, gap) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" rx="${radius}" fill="#16181A"/>${
  CELLS.flatMap((line, y) => [...line].map((c, x) => c === '#' && `<rect x="${left + x + gap / 2}" y="${top + y + gap / 2}" width="${1 - gap}" height="${1 - gap}" fill="${colour(y)}"/>`)).filter(Boolean).join('')}</svg>\n`;
const png = (size, radius, gap) => sharp(Buffer.from(mark(radius, gap)), { density: 72 * size / 16 }).resize(size, size).png().toBuffer();
await writeFile(file('favicon.svg'), mark(2, 0));
await writeFile(file('favicon-96.png'), await png(96, 2, 0));
await writeFile(file('apple-touch-icon.png'), await png(180, 0, 0.12)); // iOS rounds the corners itself
await writeFile(file('logo-192.png'), await png(192, 0, 0.12));
await writeFile(file('logo-512.png'), await png(512, 0, 0.12));
// ICO container with a PNG image, supported by modern browsers and crawlers.
const ico = await png(48, 2, 0), header = Buffer.alloc(22);
header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4);
header[6] = 48; header[7] = 48;
header.writeUInt16LE(1, 10); header.writeUInt16LE(32, 12);
header.writeUInt32LE(ico.length, 14); header.writeUInt32LE(22, 18);
await writeFile(file('favicon.ico'), Buffer.concat([header, ico]));
console.log('Rendered the AI cells: tab icon, touch icon and publisher logo.');
