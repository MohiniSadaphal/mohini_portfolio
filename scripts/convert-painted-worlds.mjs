import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ARTIFACT_DIR = 'C:\\Users\\Lenovo\\.gemini\\antigravity\\brain\\8ba9faef-4b9d-4986-98fa-cb37cd34ac0d';
const ASSETS_DIR = path.join(process.cwd(), 'public', 'assets');

const JOBS = [
  {
    src: 'bamboo_academy_courtyard_1796331890659.jpg',
    out: 'world-academy.webp',
    portraitOut: 'world-academy-portrait.webp',
    portraitPos: 'right',
  },
  {
    src: 'wuxia_apothecary_hall_1796331898696.jpg',
    out: 'world-medicine.webp',
    portraitOut: 'world-medicine-portrait.webp',
    portraitPos: 'right',
  },
  {
    src: 'wuxia_gem_stall_dusk_1796331905588.jpg',
    out: 'world-market.webp',
    portraitOut: 'world-market-portrait.webp',
    portraitPos: 'right',
  },
  {
    src: 'wuxia_mountain_schoolhouse_twilight_clean_1796331974917.jpg',
    out: 'world-schoolhouse.webp',
    portraitOut: 'world-schoolhouse-portrait.webp',
    portraitPos: 'right',
  },
  {
    src: 'wuxia_courtyard_arena_1796331917774.jpg',
    out: 'world-arena.webp',
    portraitOut: 'world-arena-portrait.webp',
    portraitPos: 'right',
  },
  {
    src: 'wuxia_night_karst_painting_1796331910680.jpg',
    out: 'world-nightsky.webp',
    portraitOut: 'world-nightsky-portrait.webp',
    portraitPos: 'right',
  },
  {
    src: 'wuxia_night_teahouse_1796331920154.jpg',
    out: 'world-teahouse.webp',
    portraitOut: 'world-teahouse-portrait.webp',
    portraitPos: 'right',
  },
];

async function main() {
  for (const job of JOBS) {
    const inPath = path.join(ARTIFACT_DIR, job.src);
    if (!fs.existsSync(inPath)) {
      throw new Error(`Missing generated painting: ${inPath}`);
    }
    const landOut = path.join(ASSETS_DIR, job.out);
    const portOut = path.join(ASSETS_DIR, job.portraitOut);

    await sharp(inPath)
      .resize(1920, 1080, { fit: 'cover' })
      .webp({ quality: 82 })
      .toFile(landOut);

    await sharp(inPath)
      .resize(900, 1600, { fit: 'cover', position: job.portraitPos })
      .webp({ quality: 80 })
      .toFile(portOut);

    console.log(
      `Converted ${job.out} (${Math.round(fs.statSync(landOut).size / 1024)} KB) + ${job.portraitOut} (${Math.round(fs.statSync(portOut).size / 1024)} KB)`
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

