// Downloads the eleven generated source images and writes the 512x688 WebP portrait cards.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const BASE = 'https://www.codebuff.com/api/v1/generate-image/';
const SOURCES = {
  'hero': '0745118b-a1bf-486e-92d7-887d1eabef5b.jpg',
  'sister': '8e75c323-7957-463b-ae84-8c33abf58500.jpg',
  'medic': '13ff8617-e5eb-4826-8648-b0f740a3ee57.jpg',
  'gunhand': '39c8fea0-5872-433c-a2c2-54cefac75020.jpg',
  'scout': 'd5b05fe1-cdfe-4eb7-af53-d8b236f8a000.jpg',
  'bard': '04354857-11c6-4e2d-b820-711b247f202b.jpg',
  'boss-superspeed': '002ec3d5-3482-40ee-8aca-735870f57478.jpg',
  'boss-defense-break': '317661f1-1534-45d3-a6b1-d52b6f10031b.jpg',
  'boss-regeneration': 'bbe99372-5816-4bd2-9556-d9e55ec03d3c.jpg',
  'beast-rust-hound': '95a7a148-0d4f-4fa7-ad15-19af0ae7f4ec.jpg',
  'beast-vulture': 'aa008896-8372-41eb-89fb-dccae65f8dce.jpg'
};

(async () => {
  const outDir = path.join(__dirname, '..', '..', 'art', 'portraits');
  fs.mkdirSync(outDir, { recursive: true });
  for (const id of Object.keys(SOURCES)) {
    const res = await fetch(BASE + SOURCES[id]);
    if (!res.ok) throw new Error(id + ': HTTP ' + res.status);
    const buf = Buffer.from(await res.arrayBuffer());
    const info = await sharp(buf)
      .resize(512, 688, { fit: 'cover' })
      .webp({ quality: 80, effort: 6 })
      .toFile(path.join(outDir, id + '.webp'));
    console.log(id, info.width + 'x' + info.height, info.size);
  }
})();
