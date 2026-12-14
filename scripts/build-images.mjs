import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { allEntries } from './image-manifest.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = {};
for (const [src, dest, w] of allEntries()) {
  const input = path.join(root, 'legacy/media', src);
  const file = path.join(root, 'public/images', dest + '.webp');
  await fs.mkdir(path.dirname(file), { recursive: true });
  const info = await sharp(input).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 74 }).toFile(file);
  out['/images/' + dest + '.webp'] = [info.width, info.height];
}
await fs.writeFile(path.join(root, 'src/content/image-sizes.json'), JSON.stringify(out, null, 1));
console.log('images:', Object.keys(out).length);
