import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const assetsDir = path.join(root, 'public', 'assets');
fs.mkdirSync(assetsDir, { recursive: true });

/**
 * Render an SVG string to an RGBA WebP (or RGB WebP) using sharp.
 */
async function renderSvgToWebp(svg, outName, { width = 1920, height = 1080, alpha = true, quality = 82 } = {}) {
  const outPath = path.join(assetsDir, outName);
  const pipeline = sharp(Buffer.from(svg), { density: 96 })
    .resize(width, height, { fit: 'fill' });

  if (!alpha) {
    pipeline.flatten({ background: '#efe8d8' });
  }

  await pipeline.webp({ quality, alphaQuality: 90 }).toFile(outPath);
  const stat = fs.statSync(outPath);
  console.log(`Generated ${outName} (${Math.round(stat.size / 1024)} KB)`);
}

async function generateSky() {
  const candidates = [
    path.join(assetsDir, 'sky-dawn-raw.png'),
    path.join(assetsDir, 'sky-dawn-raw.jpg'),
  ];
  const rawInput = candidates.find((p) => fs.existsSync(p));
  const outPath = path.join(assetsDir, 'sky-dawn.webp');
  if (rawInput) {
    await sharp(rawInput)
      .resize(1920, 1080, { fit: 'cover' })
      .webp({ quality: 82 })
      .toFile(outPath);
    const stat = fs.statSync(outPath);
    console.log(`Converted ${path.basename(rawInput)} -> sky-dawn.webp (${Math.round(stat.size / 1024)} KB)`);
    return;
  }
  if (fs.existsSync(outPath)) {
    console.log('Keeping existing sky-dawn.webp');
    return;
  }

  const skySvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <defs>
      <linearGradient id="dawnGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#e5dbc5"/>
        <stop offset="42%" stop-color="#efe8d8"/>
        <stop offset="78%" stop-color="#f2e1bc"/>
        <stop offset="100%" stop-color="#e6c88e"/>
      </linearGradient>
      <radialGradient id="sunHalo" cx="34%" cy="30%" r="42%">
        <stop offset="0%" stop-color="#fff8e6" stop-opacity="0.96"/>
        <stop offset="18%" stop-color="#f6dfab" stop-opacity="0.72"/>
        <stop offset="50%" stop-color="#e4be73" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="#efe8d8" stop-opacity="0"/>
      </radialGradient>
      <filter id="paperGrain" x="0%" y="0%" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" seed="11" result="noise"/>
        <feColorMatrix type="matrix" values="0 0 0 0 0.25  0 0 0 0 0.22  0 0 0 0 0.16  0 0 0 0.045 0"/>
      </filter>
      <filter id="softCloud" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="24"/>
      </filter>
    </defs>
    <rect width="1920" height="1080" fill="url(#dawnGrad)"/>
    <rect width="1920" height="1080" fill="url(#sunHalo)"/>
    <circle cx="652" cy="324" r="78" fill="#fff9ea" opacity="0.92"/>
    <circle cx="652" cy="324" r="98" fill="#f2d493" opacity="0.28"/>
    <g filter="url(#softCloud)" opacity="0.42">
      <ellipse cx="420" cy="410" rx="420" ry="44" fill="#f7efde"/>
      <ellipse cx="1050" cy="350" rx="520" ry="50" fill="#e9d8b5"/>
      <ellipse cx="1480" cy="520" rx="460" ry="56" fill="#f5ead4"/>
      <ellipse cx="780" cy="680" rx="680" ry="70" fill="#f7eedb"/>
    </g>
    <rect width="1920" height="1080" filter="url(#paperGrain)"/>
  </svg>`;
  await renderSvgToWebp(skySvg, 'sky-dawn.webp', { alpha: false, quality: 82 });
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
      <filter id="inkSoft">
        <feGaussianBlur stdDeviation="2.5"/>
      </filter>
    </defs>
    <!-- Far misty karst spires -->
    <path d="M-40 1080 L-40 610 C60 540 110 410 185 375 C245 348 280 465 345 485 C425 510 475 330 560 305 C635 282 680 420 760 455 C865 500 940 355 1030 330 C1120 305 1175 430 1265 460 C1365 492 1425 270 1510 250 C1585 232 1650 385 1740 415 C1820 442 1875 360 1960 390 L1960 1080 Z" fill="url(#mtnFar)" filter="url(#inkSoft)"/>
    <!-- Mid pale jade-ink ridges -->
    <path d="M-40 1080 L-40 695 C90 650 185 520 275 505 C355 492 415 585 505 595 C605 606 675 435 785 425 C875 416 935 535 1040 550 C1160 566 1255 395 1360 390 C1450 386 1510 510 1620 535 C1730 560 1840 475 1960 500 L1960 1080 Z" fill="url(#mtnJade)" filter="url(#inkSoft)"/>
    <!-- Closer misty range -->
    <path d="M-40 1080 L-40 770 C110 735 215 620 330 610 C445 600 520 695 645 705 C770 715 860 560 980 565 C1095 570 1175 680 1300 685 C1420 690 1515 540 1645 545 C1770 550 1860 640 1960 625 L1960 1080 Z" fill="url(#mtnMid)"/>
  </svg>`;
  await renderSvgToWebp(svg, 'mountains-far.webp', { alpha: true, quality: 82 });
}

async function generateCliffsPines() {
  const pinePad = (cx, cy, rx, ry, rot = 0) => `
    <g transform="translate(${cx} ${cy}) rotate(${rot})">
      <path d="M${-rx} 4 C${-rx * 0.72} ${-ry * 0.9}, ${-rx * 0.18} ${-ry * 1.15}, ${rx * 0.1} ${-ry * 0.75} C${rx * 0.35} ${-ry * 1.25}, ${rx * 0.78} ${-ry * 0.85}, ${rx} 2 C${rx * 0.68} ${ry * 0.45}, ${rx * 0.2} ${ry * 0.28}, 0 ${ry * 0.35} C${-rx * 0.32} ${ry * 0.48}, ${-rx * 0.74} ${ry * 0.36}, ${-rx} 4 Z" fill="#14130f"/>
      <path d="M${-rx * 0.85} 0 C${-rx * 0.4} ${-ry * 0.65}, ${rx * 0.3} ${-ry * 0.75}, ${rx * 0.82} -2" fill="none" stroke="#26251f" stroke-width="4" opacity="0.55"/>
    </g>
  `;

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <defs>
      <linearGradient id="cliffInk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1d1c17"/>
        <stop offset="70%" stop-color="#14130f"/>
        <stop offset="100%" stop-color="#0e0d0a"/>
      </linearGradient>
      <linearGradient id="cliffMid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2c2b24" stop-opacity="0.92"/>
        <stop offset="100%" stop-color="#14130f" stop-opacity="0.98"/>
      </linearGradient>
      <filter id="brushEdge" x="-8%" y="-8%" width="116%" height="116%">
        <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="3" seed="3" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="8"/>
      </filter>
    </defs>

    <!-- Left foreground crag -->
    <g filter="url(#brushEdge)">
      <path d="M-60 1150 L-60 780 L55 755 L115 790 L195 765 L285 835 L395 885 L470 960 L545 1150 Z" fill="url(#cliffMid)"/>
      <path d="M-60 1150 L-60 855 L95 840 L185 880 L300 940 L420 1150 Z" fill="url(#cliffInk)"/>
    </g>

    <!-- Right prominent cliff where the swordsman stands -->
    <g filter="url(#brushEdge)">
      <path d="M970 1150 L1035 975 L1115 920 L1185 885 L1255 835 L1335 815 L1425 795 L1520 760 L1645 715 L1780 650 L1980 560 L1980 1150 Z" fill="url(#cliffInk)"/>
      <path d="M1260 850 L1390 830 L1510 890 L1430 960 L1220 930 Z" fill="#25241e" opacity="0.65"/>
      <path d="M1530 780 L1720 715 L1860 760 L1760 870 L1590 845 Z" fill="#22211b" opacity="0.55"/>
    </g>

    <!-- Solid bottom edge seal so displacement filter never leaves a bottom gap -->
    <path d="M0 1080 L0 1058 L415 1058 L430 1080 Z" fill="#14130f"/>
    <path d="M990 1080 L1005 1058 L1920 1058 L1920 1080 Z" fill="#14130f"/>

    <!-- Gnarled cliff pine on far right -->
    <g fill="#14130f" stroke="#14130f" stroke-linecap="round" stroke-linejoin="round" filter="url(#brushEdge)">
      <path d="M1785 680 C1760 580 1715 515 1665 455 C1630 412 1560 392 1495 398" fill="none" stroke-width="18"/>
      <path d="M1745 570 C1795 510 1845 470 1905 452" fill="none" stroke-width="12"/>
      <path d="M1685 480 C1610 475 1545 495 1475 515" fill="none" stroke-width="10"/>
      <path d="M1620 422 C1645 360 1690 320 1745 300" fill="none" stroke-width="9"/>
      ${pinePad(1490, 390, 108, 34, -6)}
      ${pinePad(1555, 355, 92, 29, 4)}
      ${pinePad(1745, 296, 118, 36, -8)}
      ${pinePad(1645, 330, 88, 26, 5)}
      ${pinePad(1470, 512, 98, 29, -4)}
      ${pinePad(1875, 445, 112, 33, 6)}
      ${pinePad(1800, 405, 92, 26, -5)}
    </g>

    <!-- Smaller pine on left crag -->
    <g fill="#1d1c17" stroke="#1d1c17" stroke-linecap="round" filter="url(#brushEdge)">
      <path d="M105 785 C120 715 150 675 190 645" fill="none" stroke-width="11"/>
      <path d="M135 715 C95 690 55 685 15 692" fill="none" stroke-width="7"/>
      ${pinePad(195, 642, 78, 24, -8)}
      ${pinePad(135, 625, 66, 20, 4)}
      ${pinePad(28, 688, 68, 22, -4)}
    </g>
  </svg>`;
  await renderSvgToWebp(svg, 'cliffs-pines.webp', { alpha: true, quality: 82 });
}

async function generateSwordsman() {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 1080" width="960" height="1080">
    <defs>
      <linearGradient id="robeMain" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#22211b"/>
        <stop offset="55%" stop-color="#14130f"/>
        <stop offset="100%" stop-color="#0b0a08"/>
      </linearGradient>
      <linearGradient id="robeSash" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3f6b63"/>
        <stop offset="100%" stop-color="#233d38"/>
      </linearGradient>
      <filter id="clothSoft">
        <feGaussianBlur stdDeviation="0.8"/>
      </filter>
    </defs>

    <!-- Rock pedestal under feet -->
    <path d="M235 1080 L285 970 L375 930 L485 918 L595 942 L675 995 L720 1080 Z" fill="#14130f"/>
    <path d="M350 945 L480 932 L575 958 L525 1005 L365 995 Z" fill="#272620" opacity="0.7"/>

    <!-- Flowing outer cloak / wind-swept hem -->
    <path d="M445 365 C405 425 360 555 320 715 C285 830 245 895 210 945 C295 942 365 935 420 925 C465 928 530 932 590 920 C565 810 555 660 548 510 C544 430 528 380 502 358 Z" fill="url(#robeMain)"/>

    <!-- Wind-trailing inner sleeve & tail -->
    <path d="M405 415 C345 485 280 595 245 685 C285 675 330 645 370 590 Z" fill="#1b1a15" opacity="0.92"/>
    <path d="M430 535 C365 655 275 785 185 885 C255 865 325 815 390 740 Z" fill="#26251f" opacity="0.82"/>

    <!-- Jade waist sash & fluttering ribbon -->
    <path d="M432 515 C465 524 508 522 544 510 L548 542 C508 555 462 556 426 544 Z" fill="url(#robeSash)"/>
    <path d="M435 535 C385 605 325 695 292 775 C322 745 375 665 445 552 Z" fill="url(#robeSash)" opacity="0.88"/>

    <!-- Jian sword slung across back / hip -->
    <g transform="rotate(-28 485 520)">
      <rect x="478" y="255" width="12" height="515" rx="4" fill="#1b1a15" stroke="#c9a24a" stroke-width="1.5"/>
      <rect x="466" y="342" width="36" height="9" rx="3" fill="#c9a24a"/>
      <rect x="480" y="275" width="8" height="68" rx="3" fill="#3b3a34"/>
      <circle cx="484" cy="270" r="7" fill="#c9a24a"/>
      <!-- Sword tassel -->
      <path d="M484 265 C455 242 425 245 395 268" fill="none" stroke="#b3261e" stroke-width="3.5" stroke-linecap="round"/>
    </g>

    <!-- Shoulders & collar -->
    <path d="M418 375 C445 342 505 342 538 372 C558 392 565 445 552 505 C512 518 462 518 424 502 C408 455 405 405 418 375 Z" fill="#191813"/>

    <!-- Head & topknot (seen from behind) -->
    <ellipse cx="478" cy="306" rx="34" ry="40" fill="#14130f"/>
    <circle cx="478" cy="264" r="15" fill="#14130f"/>
    <path d="M466 266 L490 266" stroke="#c9a24a" stroke-width="3" stroke-linecap="round"/>
    <!-- Hair ribbon streaming in the wind -->
    <path d="M465 268 C415 278 355 298 302 325 C345 316 405 298 465 280 Z" fill="#b3261e" opacity="0.9"/>
    <path d="M465 274 C422 292 372 325 335 360 C372 338 418 306 468 282 Z" fill="#b3261e" opacity="0.72"/>
  </svg>`;
  await renderSvgToWebp(svg, 'swordsman.webp', { width: 960, height: 1080, alpha: true, quality: 84 });
}

async function generateMist() {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <defs>
      <radialGradient id="mistA" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#efe8d8" stop-opacity="0.78"/>
        <stop offset="45%" stop-color="#efe8d8" stop-opacity="0.38"/>
        <stop offset="82%" stop-color="#efe8d8" stop-opacity="0.08"/>
        <stop offset="100%" stop-color="#efe8d8" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="mistB" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#f7f1e4" stop-opacity="0.68"/>
        <stop offset="48%" stop-color="#efe8d8" stop-opacity="0.28"/>
        <stop offset="84%" stop-color="#efe8d8" stop-opacity="0.06"/>
        <stop offset="100%" stop-color="#efe8d8" stop-opacity="0"/>
      </radialGradient>
      <filter id="mistBlur" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="24"/>
      </filter>
    </defs>
    <g filter="url(#mistBlur)">
      <ellipse cx="520" cy="560" rx="390" ry="185" fill="url(#mistA)"/>
      <ellipse cx="980" cy="520" rx="480" ry="205" fill="url(#mistB)"/>
      <ellipse cx="1390" cy="590" rx="390" ry="175" fill="url(#mistA)"/>
      <ellipse cx="960" cy="680" rx="680" ry="210" fill="url(#mistB)"/>
    </g>
  </svg>`;
  await renderSvgToWebp(svg, 'mist.webp', { alpha: true, quality: 80 });
}

async function generateBamboo() {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <defs>
      <linearGradient id="bamDark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1b2622" stop-opacity="0.88"/>
        <stop offset="100%" stop-color="#14130f" stop-opacity="0.96"/>
      </linearGradient>
      <linearGradient id="bamPale" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3f6b63" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="#3b3a34" stop-opacity="0.16"/>
      </linearGradient>
    </defs>

    <!-- Distant pale bamboo stalks -->
    <g stroke="url(#bamPale)" fill="none" stroke-linecap="round">
      <path d="M240 1080 Q255 540 230 0" stroke-width="14"/>
      <path d="M360 1080 Q345 540 375 0" stroke-width="10"/>
      <path d="M1420 1080 Q1445 540 1410 0" stroke-width="12"/>
      <path d="M1580 1080 Q1550 540 1595 0" stroke-width="16"/>
      <path d="M1740 1080 Q1760 540 1720 0" stroke-width="11"/>
    </g>

    <!-- Foreground left & right framing bamboo -->
    <g fill="url(#bamDark)">
      <!-- Left stalks -->
      <path d="M90 1080 L112 0 L132 0 L114 1080 Z"/>
      <path d="M172 1080 L152 0 L166 0 L188 1080 Z" opacity="0.75"/>
      <!-- Right stalks -->
      <path d="M1785 1080 L1810 0 L1834 0 L1810 1080 Z"/>
      <path d="M1695 1080 L1722 0 L1736 0 L1712 1080 Z" opacity="0.78"/>
    </g>

    <!-- Bamboo nodes -->
    <g stroke="#efe8d8" stroke-width="3" opacity="0.55">
      <line x1="94" y1="820" x2="118" y2="820"/>
      <line x1="98" y1="590" x2="122" y2="590"/>
      <line x1="103" y1="360" x2="127" y2="360"/>
      <line x1="108" y1="150" x2="132" y2="150"/>
      <line x1="1788" y1="840" x2="1816" y2="840"/>
      <line x1="1794" y1="610" x2="1822" y2="610"/>
      <line x1="1800" y1="370" x2="1828" y2="370"/>
      <line x1="1806" y1="160" x2="1834" y2="160"/>
    </g>

    <!-- Bamboo leaf clusters -->
    <g fill="#1d2823" opacity="0.88">
      <path d="M116 360 C175 335 235 340 275 362 C225 368 175 366 116 360 Z"/>
      <path d="M122 364 C165 385 215 415 245 445 C195 425 155 395 122 364 Z"/>
      <path d="M118 355 C145 305 185 275 230 262 C195 295 162 325 118 355 Z"/>
      <path d="M1800 370 C1735 345 1675 352 1630 374 C1685 380 1740 378 1800 370 Z"/>
      <path d="M1795 374 C1748 398 1695 432 1665 462 C1715 442 1758 408 1795 374 Z"/>
      <path d="M1804 160 C1740 135 1675 142 1620 172 C1685 170 1745 168 1804 160 Z"/>
      <path d="M110 150 C170 128 228 135 278 160 C222 158 165 156 110 150 Z"/>
    </g>
  </svg>`;
  await renderSvgToWebp(svg, 'bamboo.webp', { alpha: true, quality: 82 });
}

async function generatePavilion() {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <defs>
      <linearGradient id="pavInk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1d1c17" stop-opacity="0.92"/>
        <stop offset="100%" stop-color="#14130f" stop-opacity="0.98"/>
      </linearGradient>
    </defs>
    <!-- Cliff base on right-center background -->
    <path d="M1110 1120 L1210 905 L1350 855 L1640 845 L1960 810 L1960 1120 Z" fill="#1c1b16" opacity="0.9"/>
    <!-- Traditional two-tier pavilion seated firmly on the cliff -->
    <g fill="url(#pavInk)" transform="translate(1320, 535)">
      <rect x="45" y="300" width="290" height="28" rx="3"/>
      <rect x="75" y="205" width="12" height="100"/>
      <rect x="145" y="205" width="12" height="100"/>
      <rect x="225" y="205" width="12" height="100"/>
      <rect x="295" y="205" width="12" height="100"/>
      <path d="M-25 215 Q90 205 190 148 Q290 205 405 215 Q315 232 190 226 Q65 232 -25 215 Z"/>
      <rect x="115" y="102" width="150" height="58" opacity="0.88"/>
      <path d="M35 118 Q125 108 190 42 Q255 108 345 118 Q268 134 190 128 Q112 134 35 118 Z"/>
      <path d="M190 12 L196 46 L184 46 Z"/>
      <circle cx="190" cy="14" r="6" fill="#c9a24a"/>
    </g>
    <!-- Ink pine branch top-left -->
    <g fill="#14130f" opacity="0.78">
      <path d="M-10 165 C140 185 245 225 360 215 C245 240 135 210 -10 198 Z"/>
      <path d="M240 205 C270 182 315 175 355 186 C390 176 425 185 445 204 C410 216 365 212 340 215 C305 219 268 216 240 205 Z"/>
      <path d="M125 176 C158 152 205 148 242 162 C272 156 300 165 312 182 C278 192 235 186 205 189 C175 191 148 186 125 176 Z"/>
    </g>
  </svg>`;
  await renderSvgToWebp(svg, 'pavilion.webp', { alpha: true, quality: 82 });
}

async function generateWeapons() {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <g fill="#14130f" opacity="0.82">
      <!-- Wooden rack silhouette on right edge -->
      <rect x="1485" y="340" width="18" height="620" rx="5"/>
      <rect x="1745" y="340" width="18" height="620" rx="5"/>
      <rect x="1450" y="945" width="90" height="22" rx="4"/>
      <rect x="1710" y="945" width="90" height="22" rx="4"/>
      <rect x="1455" y="420" width="340" height="16" rx="4"/>
      <rect x="1465" y="575" width="320" height="14" rx="4"/>
      <rect x="1465" y="730" width="320" height="14" rx="4"/>
      <!-- Resting jian blades -->
      <path d="M1410 418 L1830 410 L1850 418 L1410 424 Z"/>
      <rect x="1390" y="408" width="22" height="24" rx="3" fill="#c9a24a"/>
      <path d="M1430 572 L1815 566 L1830 572 L1430 578 Z"/>
      <rect x="1408" y="562" width="22" height="22" rx="3" fill="#b3261e"/>
      <!-- Upright spear -->
      <rect x="1618" y="210" width="10" height="750" rx="3"/>
      <path d="M1623 135 L1638 215 L1608 215 Z"/>
      <path d="M1618 215 C1592 238 1585 268 1595 295" fill="none" stroke="#b3261e" stroke-width="5" stroke-linecap="round"/>
    </g>
    <!-- Subtle brush sweep across bottom -->
    <path d="M0 980 Q480 910 980 960 T1920 920 L1920 1080 L0 1080 Z" fill="#14130f" opacity="0.16"/>
  </svg>`;
  await renderSvgToWebp(svg, 'weapons.webp', { alpha: true, quality: 82 });
}

async function generateTeahouse() {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
    <defs>
      <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#f7d388" stop-opacity="0.85"/>
        <stop offset="50%" stop-color="#c9a24a" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="#efe8d8" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <!-- Gentle lakeside / hill silhouette -->
    <path d="M0 1080 L0 865 Q420 820 880 860 T1920 835 L1920 1080 Z" fill="#14130f" opacity="0.88"/>
    <!-- Teahouse structure on left-bottom -->
    <g transform="translate(115, 515)" fill="#14130f">
      <rect x="45" y="220" width="340" height="145" opacity="0.88"/>
      <rect x="65" y="245" width="75" height="90" fill="#e9c882" opacity="0.45"/>
      <rect x="175" y="245" width="85" height="90" fill="#e9c882" opacity="0.45"/>
      <rect x="290" y="245" width="65" height="90" fill="#e9c882" opacity="0.45"/>
      <!-- Curved roof -->
      <path d="M-25 225 Q115 210 215 135 Q315 210 455 225 Q340 245 215 238 Q90 245 -25 225 Z"/>
      <!-- Hanging lantern -->
      <circle cx="415" cy="272" r="56" fill="url(#lanternGlow)"/>
      <line x1="415" y1="226" x2="415" y2="254" stroke="#14130f" stroke-width="3"/>
      <ellipse cx="415" cy="272" rx="14" ry="20" fill="#b3261e"/>
    </g>
  </svg>`;
  await renderSvgToWebp(svg, 'teahouse.webp', { alpha: true, quality: 82 });
}

function generatePlaceholderPdf() {
  const resumePath = path.join(root, 'public', 'resume.pdf');
  if (fs.existsSync(resumePath) && fs.statSync(resumePath).size > 2048) {
    console.log('Keeping existing public/resume.pdf');
    return;
  }
  const text = 'Placeholder Resume - Replace public/resume.pdf with your own PDF resume.';
  const streamContent = `BT /F1 14 Tf 54 720 Td (${text}) Tj ET`;
  const objs = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'utf8')} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objs) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefPos = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  fs.writeFileSync(path.join(root, 'public', 'resume.pdf'), pdf, 'utf8');
  console.log('Generated public/resume.pdf');
}

async function main() {
  await generateSky();
  await generateMountainsFar();
  await generateCliffsPines();
  await generateSwordsman();
  await generateMist();
  await generateBamboo();
  await generatePavilion();
  await generateWeapons();
  await generateTeahouse();
  generatePlaceholderPdf();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
