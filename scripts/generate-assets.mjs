import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const assetsDir = path.join(root, 'public', 'assets');
fs.mkdirSync(assetsDir, { recursive: true });

async function renderSvgToWebp(svg, outName, { width = 1920, height = 1080, alpha = true, quality = 80 } = {}) {
  const outPath = path.join(assetsDir, outName);
  const pipeline = sharp(Buffer.from(svg), { density: 96 }).resize(width, height, { fit: 'fill' });
  if (!alpha) {
    pipeline.flatten({ background: '#efe8d8' });
  }
  await pipeline.webp({ quality, alphaQuality: 88 }).toFile(outPath);
  const stat = fs.statSync(outPath);
  console.log(`Generated ${outName} (${Math.round(stat.size / 1024)} KB)`);
}

async function generateSkyAndPortrait() {
  const outPath = path.join(assetsDir, 'sky-dawn.webp');
  const portraitOut = path.join(assetsDir, 'sky-dawn-portrait.webp');

  if (!fs.existsSync(outPath)) {
    const skySvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
      <defs>
        <linearGradient id="dawnGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#e5dbc5"/>
          <stop offset="50%" stop-color="#efe8d8"/>
          <stop offset="100%" stop-color="#e6c88e"/>
        </linearGradient>
        <radialGradient id="sunHalo" cx="38%" cy="32%" r="42%">
          <stop offset="0%" stop-color="#fff8e6" stop-opacity="0.96"/>
          <stop offset="35%" stop-color="#f2d493" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#efe8d8" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1920" height="1080" fill="url(#dawnGrad)"/>
      <rect width="1920" height="1080" fill="url(#sunHalo)"/>
      <circle cx="720" cy="340" r="82" fill="#fff9ea" opacity="0.92"/>
    </svg>`;
    await renderSvgToWebp(skySvg, 'sky-dawn.webp', { alpha: false, quality: 80 });
  } else {
    console.log('Keeping existing sky-dawn.webp');
  }

  // Portrait crop (900x1600) centered on the warm dawn sun
  await sharp(outPath)
    .resize(900, 1600, { fit: 'cover', position: 'left' })
    .webp({ quality: 80 })
    .toFile(portraitOut);
  console.log(`Generated sky-dawn-portrait.webp (${Math.round(fs.statSync(portraitOut).size / 1024)} KB)`);
}

async function generateMountainsFar() {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <defs>
      <linearGradient id="mtnFar" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#5d5c54" stop-opacity="0.48"/>
        <stop offset="55%" stop-color="#7c796c" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="#efe8d8" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="mtnMid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3b3a34" stop-opacity="0.68"/>
        <stop offset="65%" stop-color="#5a574d" stop-opacity="0.42"/>
        <stop offset="100%" stop-color="#efe8d8" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="mtnJade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3f6b63" stop-opacity="0.36"/>
        <stop offset="75%" stop-color="#5a756c" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#efe8d8" stop-opacity="0"/>
      </linearGradient>
      <filter id="inkSoft"><feGaussianBlur stdDeviation="2.5"/></filter>
    </defs>
    <path d="M-40 1080 L-40 610 C60 540 110 410 185 375 C245 348 280 465 345 485 C425 510 475 330 560 305 C635 282 680 420 760 455 C865 500 940 355 1030 330 C1120 305 1175 430 1265 460 C1365 492 1425 270 1510 250 C1585 232 1650 385 1740 415 C1820 442 1875 360 1960 390 L1960 1080 Z" fill="url(#mtnFar)" filter="url(#inkSoft)"/>
    <path d="M-40 1080 L-40 695 C90 650 185 520 275 505 C355 492 415 585 505 595 C605 606 675 435 785 425 C875 416 935 535 1040 550 C1160 566 1255 395 1360 390 C1450 386 1510 510 1620 535 C1730 560 1840 475 1960 500 L1960 1080 Z" fill="url(#mtnJade)" filter="url(#inkSoft)"/>
    <path d="M-40 1080 L-40 770 C110 735 215 620 330 610 C445 600 520 695 645 705 C770 715 860 560 980 565 C1095 570 1175 680 1300 685 C1420 690 1515 540 1645 545 C1770 550 1860 640 1960 625 L1960 1080 Z" fill="url(#mtnMid)"/>
  </svg>`;
  await renderSvgToWebp(svg, 'mountains-far.webp', { alpha: true, quality: 80 });

  const portraitSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1600" width="900" height="1600">
    <defs>
      <linearGradient id="pmFar" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#5d5c54" stop-opacity="0.5"/>
        <stop offset="70%" stop-color="#efe8d8" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="pmMid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3b3a34" stop-opacity="0.72"/>
        <stop offset="75%" stop-color="#efe8d8" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path d="M-30 1600 L-30 760 C90 660 165 500 250 480 C340 458 410 620 495 630 C590 640 680 410 775 390 C845 375 885 480 930 510 L930 1600 Z" fill="url(#pmFar)"/>
    <path d="M-30 1600 L-30 920 C120 860 220 710 340 700 C460 690 545 815 660 800 C760 785 840 680 930 710 L930 1600 Z" fill="url(#pmMid)"/>
  </svg>`;
  await renderSvgToWebp(portraitSvg, 'mountains-far-portrait.webp', { width: 900, height: 1600, alpha: true, quality: 80 });
}

async function generateCliffsPines() {
  const pinePad = (cx, cy, rx, ry, rot = 0) => `
    <g transform="translate(${cx} ${cy}) rotate(${rot})">
      <path d="M${-rx} 4 C${-rx * 0.72} ${-ry * 0.9}, ${-rx * 0.18} ${-ry * 1.15}, ${rx * 0.1} ${-ry * 0.75} C${rx * 0.35} ${-ry * 1.25}, ${rx * 0.78} ${-ry * 0.85}, ${rx} 2 C${rx * 0.68} ${ry * 0.45}, ${rx * 0.2} ${ry * 0.28}, 0 ${ry * 0.35} C${-rx * 0.32} ${ry * 0.48}, ${-rx * 0.74} ${ry * 0.36}, ${-rx} 4 Z" fill="#14130f"/>
    </g>
  `;

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <defs>
      <linearGradient id="cliffInk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1d1c17"/>
        <stop offset="100%" stop-color="#0e0d0a"/>
      </linearGradient>
      <filter id="brushEdge" x="-8%" y="-8%" width="116%" height="116%">
        <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="3" seed="3" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="8"/>
      </filter>
    </defs>
    <g filter="url(#brushEdge)">
      <path d="M-60 1150 L-60 780 L55 755 L115 790 L195 765 L285 835 L395 885 L470 960 L545 1150 Z" fill="#2c2b24"/>
      <path d="M970 1150 L1035 975 L1115 920 L1185 885 L1255 835 L1335 815 L1425 795 L1520 760 L1645 715 L1780 650 L1980 560 L1980 1150 Z" fill="url(#cliffInk)"/>
    </g>
    <path d="M0 1080 L0 1058 L415 1058 L430 1080 Z" fill="#14130f"/>
    <path d="M990 1080 L1005 1058 L1920 1058 L1920 1080 Z" fill="#14130f"/>
    <g fill="#14130f" stroke="#14130f" stroke-linecap="round" filter="url(#brushEdge)">
      <path d="M1785 680 C1760 580 1715 515 1665 455 C1630 412 1560 392 1495 398" fill="none" stroke-width="18"/>
      <path d="M1745 570 C1795 510 1845 470 1905 452" fill="none" stroke-width="12"/>
      ${pinePad(1490, 390, 108, 34, -6)}
      ${pinePad(1555, 355, 92, 29, 4)}
      ${pinePad(1745, 296, 118, 36, -8)}
      ${pinePad(1875, 445, 112, 33, 6)}
      <path d="M105 785 C120 715 150 675 190 645" fill="none" stroke-width="11"/>
      ${pinePad(195, 642, 78, 24, -8)}
      ${pinePad(135, 625, 66, 20, 4)}
    </g>
  </svg>`;
  await renderSvgToWebp(svg, 'cliffs-pines.webp', { alpha: true, quality: 80 });

  // Portrait-composed cliff + pine so swordsman & pine stay prominent on phones
  const portraitSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1600" width="900" height="1600">
    <path d="M-30 1600 L-30 1080 L180 1015 L390 960 L590 940 L780 870 L930 810 L930 1600 Z" fill="#14130f"/>
    <g fill="#14130f" stroke="#14130f" stroke-linecap="round">
      <path d="M770 890 C735 760 660 685 570 645" fill="none" stroke-width="18"/>
      <path d="M715 745 C785 690 845 660 910 645" fill="none" stroke-width="12"/>
      ${pinePad(565, 640, 118, 36, -6)}
      ${pinePad(650, 600, 96, 30, 5)}
      ${pinePad(845, 640, 115, 34, 6)}
    </g>
  </svg>`;
  await renderSvgToWebp(portraitSvg, 'cliffs-pines-portrait.webp', { width: 900, height: 1600, alpha: true, quality: 80 });
}

async function generateAcademyHall() {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <path d="M0 1080 L0 890 Q520 845 980 875 T1920 850 L1920 1080 Z" fill="#1b2622" opacity="0.92"/>
    <g transform="translate(650, 420)" fill="#18221e">
      <!-- Stone courtyard steps -->
      <rect x="60" y="425" width="520" height="32" rx="4" fill="#2c3832"/>
      <rect x="20" y="455" width="600" height="38" rx="4" fill="#1d2823"/>
      <!-- Courtyard pillars & lattice doors -->
      <rect x="105" y="255" width="430" height="175" fill="#22302a" opacity="0.88"/>
      <rect x="220" y="275" width="200" height="150" fill="#efe8d8" opacity="0.28"/>
      <rect x="115" y="245" width="16" height="185"/>
      <rect x="215" y="245" width="14" height="185"/>
      <rect x="412" y="245" width="14" height="185"/>
      <rect x="510" y="245" width="16" height="185"/>
      <!-- Upturned academy eaves -->
      <path d="M-20 250 Q165 232 320 148 Q475 232 660 250 Q495 272 320 264 Q145 272 -20 250 Z"/>
      <path d="M75 150 Q200 138 320 72 Q440 138 565 150 Q445 166 320 160 Q195 166 75 150 Z"/>
      <rect x="265" y="218" width="110" height="34" rx="4" fill="#b3261e" opacity="0.9"/>
    </g>
  </svg>`;
  await renderSvgToWebp(svg, 'academy-hall.webp', { alpha: true, quality: 80 });
}

async function generateMedicineHall() {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <!-- Apothecary floor -->
    <path d="M0 1080 L0 885 L1920 885 L1920 1080 Z" fill="#1e1714" opacity="0.92"/>
    <!-- Left medicine herb cabinet shelves -->
    <g transform="translate(120, 290)" fill="#2a1e18">
      <rect x="0" y="0" width="380" height="595" rx="6" opacity="0.9"/>
      <g fill="#463226" stroke="#c9a24a" stroke-width="2" opacity="0.82">
        <rect x="26" y="40" width="95" height="62" rx="4"/>
        <rect x="142" y="40" width="95" height="62" rx="4"/>
        <rect x="258" y="40" width="95" height="62" rx="4"/>
        <rect x="26" y="128" width="95" height="62" rx="4"/>
        <rect x="142" y="128" width="95" height="62" rx="4"/>
        <rect x="258" y="128" width="95" height="62" rx="4"/>
        <rect x="26" y="216" width="95" height="62" rx="4"/>
        <rect x="142" y="216" width="95" height="62" rx="4"/>
        <rect x="258" y="216" width="95" height="62" rx="4"/>
      </g>
      <!-- Ceramic medicine jars -->
      <ellipse cx="75" cy="365" rx="28" ry="38" fill="#3f6b63"/>
      <ellipse cx="185" cy="372" rx="24" ry="32" fill="#efe8d8" opacity="0.72"/>
      <ellipse cx="295" cy="360" rx="30" ry="42" fill="#b3261e" opacity="0.85"/>
    </g>
    <!-- Right hanging jade X-ray anatomical scroll -->
    <g transform="translate(1320, 210)">
      <rect x="-14" y="0" width="328" height="14" rx="7" fill="#14130f"/>
      <rect x="12" y="14" width="276" height="440" fill="#2c534c" opacity="0.88" stroke="#c9a24a" stroke-width="3"/>
      <!-- Glowing ribcage/lung X-ray ink diagram -->
      <g stroke="#d9f0ea" stroke-width="4" fill="none" opacity="0.85">
        <line x1="150" y1="78" x2="150" y2="365"/>
        <path d="M145 120 C95 118 65 160 72 225 C78 270 112 295 144 285"/>
        <path d="M155 120 C205 118 235 160 228 225 C222 270 188 295 156 285"/>
        <path d="M90 155 Q150 175 210 155"/>
        <path d="M84 195 Q150 218 216 195"/>
        <path d="M90 235 Q150 255 210 235"/>
      </g>
      <circle cx="192" cy="188" r="22" fill="#b3261e" opacity="0.65"/>
      <rect x="-14" y="454" width="328" height="14" rx="7" fill="#14130f"/>
    </g>
  </svg>`;
  await renderSvgToWebp(svg, 'hall-medicine.webp', { alpha: true, quality: 80 });
}

async function generateGemMarket() {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <defs>
      <radialGradient id="gemGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffd97d" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="#ffd97d" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <path d="M0 1080 L0 890 L1920 890 L1920 1080 Z" fill="#1d1414" opacity="0.94"/>
    <!-- Merchant timber stall on right -->
    <g transform="translate(1150, 280)" fill="#241715">
      <rect x="40" y="185" width="16" height="425"/>
      <rect x="520" y="185" width="16" height="425"/>
      <rect x="20" y="450" width="540" height="160" rx="6" fill="#2e1d19"/>
      <path d="M-40 190 Q290 95 620 190 Q460 215 290 205 Q120 215 -40 190 Z"/>
      <!-- Glowing hanging lanterns -->
      <circle cx="120" cy="260" r="68" fill="url(#gemGlow)"/>
      <ellipse cx="120" cy="260" rx="22" ry="30" fill="#b3261e"/>
      <circle cx="460" cy="260" r="68" fill="url(#gemGlow)"/>
      <ellipse cx="460" cy="260" rx="22" ry="30" fill="#c9a24a"/>
      <!-- Glowing faceted gemstones on counter -->
      <polygon points="160,445 190,405 220,445 190,468" fill="#7be0d6" stroke="#efe8d8" stroke-width="2"/>
      <polygon points="275,442 315,390 355,442 315,470" fill="#ffe799" stroke="#ffffff" stroke-width="2.5"/>
      <polygon points="400,446 428,412 456,446 428,468" fill="#e0665c" stroke="#efe8d8" stroke-width="2"/>
    </g>
    <!-- Left distant market banner -->
    <g transform="translate(150, 260)" fill="#241715">
      <rect x="0" y="0" width="14" height="630"/>
      <rect x="14" y="36" width="96" height="240" fill="#b3261e" opacity="0.88"/>
      <circle cx="62" cy="315" r="44" fill="url(#gemGlow)"/>
      <ellipse cx="62" cy="315" rx="16" ry="22" fill="#e6a84c"/>
    </g>
  </svg>`;
  await renderSvgToWebp(svg, 'market-gems.webp', { alpha: true, quality: 80 });
}

async function generateSchoolhouse() {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <defs>
      <radialGradient id="lampWarm" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffe59e" stop-opacity="0.92"/>
        <stop offset="100%" stop-color="#c9a24a" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <!-- Terraced mountain fields -->
    <path d="M0 1080 L0 790 Q460 725 960 800 T1920 760 L1920 1080 Z" fill="#232924" opacity="0.86"/>
    <path d="M0 1080 L0 885 Q540 835 1080 895 T1920 860 L1920 1080 Z" fill="#171b18" opacity="0.95"/>
    <!-- Village schoolhouse on right -->
    <g transform="translate(1160, 460)" fill="#181713">
      <rect x="50" y="180" width="440" height="225" fill="#26241f"/>
      <!-- Warm glowing windows -->
      <rect x="95" y="225" width="92" height="96" rx="4" fill="#f7ce76" opacity="0.82"/>
      <rect x="225" y="225" width="92" height="96" rx="4" fill="#f7ce76" opacity="0.82"/>
      <rect x="355" y="225" width="92" height="180" rx="4" fill="#3a2c22"/>
      <!-- Tiled roof -->
      <path d="M-25 190 Q270 85 565 190 Q420 212 270 205 Q120 212 -25 190 Z"/>
      <!-- Study lamp -->
      <circle cx="141" cy="273" r="95" fill="url(#lampWarm)"/>
    </g>
  </svg>`;
  await renderSvgToWebp(svg, 'schoolhouse.webp', { alpha: true, quality: 80 });
}

async function generateArenaMartial() {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <!-- Stepped stone arena tiers -->
    <path d="M0 1080 L0 870 L420 870 L480 820 L1440 820 L1500 870 L1920 870 L1920 1080 Z" fill="#18161a" opacity="0.94"/>
    <!-- Plum-blossom wooden training stakes -->
    <g fill="#2d231e" stroke="#c9a24a" stroke-width="2">
      <rect x="260" y="690" width="24" height="190" rx="4"/>
      <rect x="360" y="645" width="24" height="235" rx="4"/>
      <rect x="460" y="605" width="24" height="275" rx="4"/>
      <rect x="1420" y="610" width="24" height="270" rx="4"/>
      <rect x="1520" y="655" width="24" height="225" rx="4"/>
      <rect x="1620" y="700" width="24" height="180" rx="4"/>
    </g>
    <!-- Crimson martial banners -->
    <g>
      <rect x="155" y="210" width="12" height="670" fill="#14130f"/>
      <path d="M167 235 L295 245 L280 510 L167 540 Z" fill="#b3261e" opacity="0.92"/>
      <rect x="1740" y="210" width="12" height="670" fill="#14130f"/>
      <path d="M1740 235 L1612 245 L1627 510 L1740 540 Z" fill="#b3261e" opacity="0.92"/>
    </g>
  </svg>`;
  await renderSvgToWebp(svg, 'arena-martial.webp', { alpha: true, quality: 80 });
}

async function generateNightPeaks() {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <!-- Indigo mountain silhouettes (moon is rendered dynamically on the continuous celestial arc) -->
    <path d="M0 1080 L0 740 C220 690 360 560 540 580 C720 600 840 720 1020 690 C1200 660 1380 510 1580 540 C1740 564 1840 650 1920 630 L1920 1080 Z" fill="#111829" opacity="0.9"/>
    <path d="M0 1080 L0 855 C280 820 520 755 820 815 C1120 875 1440 745 1920 805 L1920 1080 Z" fill="#0b101d" opacity="0.98"/>
  </svg>`;
  await renderSvgToWebp(svg, 'night-peaks.webp', { alpha: true, quality: 80 });
}

async function generateTeahouseLanterns() {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <defs>
      <radialGradient id="warmLantern" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffd87d" stop-opacity="0.95"/>
        <stop offset="45%" stop-color="#e87e35" stop-opacity="0.38"/>
        <stop offset="100%" stop-color="#0d1322" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <!-- Foreground pine bough + glowing night lanterns -->
    <path d="M1920 120 C1740 165 1580 215 1440 205 C1595 235 1745 200 1920 165 Z" fill="#0b101b"/>
    <line x1="1560" y1="210" x2="1560" y2="275" stroke="#0b101b" stroke-width="4"/>
    <circle cx="1560" cy="308" r="115" fill="url(#warmLantern)"/>
    <ellipse cx="1560" cy="308" rx="26" ry="36" fill="#d9452c"/>
    <line x1="1730" y1="188" x2="1730" y2="238" stroke="#0b101b" stroke-width="4"/>
    <circle cx="1730" cy="264" r="95" fill="url(#warmLantern)"/>
    <ellipse cx="1730" cy="264" rx="22" ry="30" fill="#e89a35"/>
  </svg>`;
  await renderSvgToWebp(svg, 'teahouse-lanterns.webp', { alpha: true, quality: 80 });
}

async function main() {
  await generateSkyAndPortrait();
  await generateMountainsFar();
  await generateCliffsPines();
  await generateAcademyHall();
  await generateMedicineHall();
  await generateGemMarket();
  await generateSchoolhouse();
  await generateArenaMartial();
  await generateNightPeaks();
  await generateTeahouseLanterns();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
