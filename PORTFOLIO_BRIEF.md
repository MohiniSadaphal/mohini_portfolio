# Project Brief: Wuxia Ink-Wash Portfolio (scroll-driven, GitHub Pages)

You are building a personal portfolio website. Read this whole file before writing code. Work in the order given in **Build Order**, and check every item in **Acceptance Checklist** before finishing.

## 1. Goal

A cinematic, scroll-driven single-page portfolio themed on a wuxia ("Where Winds Meet" style) world: ink-wash mountains, mist, pines, a lone swordsman, red seal stamps.

It should **work like the IIT Bombay Techfest website**: a fixed game-style HUD (side docks and top nav) over a full-screen layered scene. As the visitor scrolls, the camera appears to travel forward through the world, passing through mist into the next scene. Each portfolio section is one scene.

It must look polished, run smoothly (60 fps on a mid-range laptop), and deploy to **GitHub Pages**.

**Legal note:** Do not use any official Where Winds Meet art, logo, music or text. Use only the original assets in `public/assets/` and CSS/SVG drawn by you.

## 2. Tech Stack

- **Vite + React 18** (JavaScript or TypeScript, your choice; prefer TypeScript).
- **GSAP + ScrollTrigger** for scroll-linked animation. Install via npm, not a CDN.
- **Lenis** for smooth scrolling, wired to ScrollTrigger (`lenis.on('scroll', ScrollTrigger.update)` and drive Lenis from `gsap.ticker`).
- **Plain CSS** (CSS variables, no UI framework). One global `index.css` plus component CSS files or CSS modules.
- No backend. The contact form, if any, must use a mailto link or a free form service (Formspree), configured by an environment variable.

## 3. Design System

### Colors (CSS variables on `:root`)
| Token | Value | Use |
|---|---|---|
| `--paper` | `#efe8d8` | page background, panel fill |
| `--ink` | `#14130f` | text, dark panels |
| `--ink-soft` | `#3b3a34` | secondary text |
| `--seal` | `#b3261e` | buttons, seal stamp, accents |
| `--jade` | `#3f6b63` | links, frames, highlights |
| `--gold` | `#c9a24a` | thin decorative lines only |

### Typography
- Headings: **Ma Shan Zhi** style brush font. Use `Ma Shan Zheng` from Google Fonts, fallback `serif`.
- Body: `Noto Serif`, fallback `Georgia, serif`.
- UI labels (dock, nav): `Space Grotesk` or `Noto Sans`, uppercase, letter-spacing `0.08em`.
- Self-host fonts through `@fontsource` packages so nothing blocks on external requests. Use `font-display: swap`.

### Look
- Panels look like **hanging scrolls**: paper-colored, slightly textured, with thin dark top and bottom rods (CSS pseudo-elements), soft shadow.
- Buttons look like **red seal stamps**: seal red, slight rotation (-2deg), rough edge via `clip-path` or an SVG filter, uppercase.
- Headings can have a subtle ink-bleed effect (soft `text-shadow`), not heavy blur.
- Keep text high-contrast. Body text on any image must sit on a panel or have a readable scrim.

## 4. Layout and HUD (fixed on every screen, like Techfest)

1. **Left dock** (desktop): vertical rounded panel, vertically centered. Icon + small label for each section: Home, About, Projects, Skills, Contact. The active section is highlighted in seal red. Click scrolls smoothly to that scene.
2. **Top nav** (desktop): centered angular bar with chamfered corners (use `clip-path: polygon(...)`), links: About, Projects, Contact. A small gold badge above one item is optional (for example "3 quests").
3. **Logo** (top left): the owner's initials in brush font, with a small red seal square.
4. **Right dock** (desktop): vertical panel of social icons (GitHub, LinkedIn, X, Email). Use inline SVG icons. Each link has an `aria-label`.
5. **Top right button:** "Resume", linking to `/resume.pdf` (file provided in `public/`).
6. **Scroll hint** on the first scene: the word `SCROLL` with an animated vertical line.
7. **Mobile (below 980px):** hide the top nav and right dock. Left dock becomes a bottom bar. Socials move into the Contact scene. The scene layout stacks vertically.

All HUD elements: `position: fixed`, `z-index` above scenes, translucent dark background with `backdrop-filter: blur(6px)`.

## 5. Assets

Location: `public/assets/`. Export every file as **WebP** (AVIF optional), max 2400px wide, quality about 80, with **real alpha transparency** where noted.

| File | Content | Alpha? |
|---|---|---|
| `sky-dawn.webp` | cream and gold dawn sky with sun | no |
| `mountains-far.webp` | pale misty peaks | yes |
| `cliffs-pines.webp` | dark cliffs with pine trees | yes |
| `swordsman.webp` | robed swordsman on a rock, seen from behind | yes |
| `mist.webp` | soft translucent mist band | yes |

**Important:** the supplied asset sheet (`asset-sheet.png`) has a **fake checkerboard baked into its pixels**; it does not have real transparency. Do not use it directly. Slice it into the files above, then remove the checkerboard background properly (for example with the `rembg` Python package, or a flood-fill plus manual cleanup for hard edges). For soft-edged pieces (mist, sky, far mountains), if clean removal is not possible, use `mix-blend-mode: multiply` over the paper color as a fallback, and leave a note in `README.md`.

If other scene art is not available yet (bamboo grove, pavilion, weapon rack, teahouse, seal stamp, leaves), create **placeholders**: simple SVG/CSS ink silhouettes in the same palette, in files named so they can be swapped later (`bamboo.webp`, `pavilion.webp`, `weapons.webp`, `teahouse.webp`, `seal.svg`, `leaf.svg`). Keep all asset paths in one file, `src/assets.js`, so replacing art never requires editing components.

## 6. Scenes (one per section)

Each scene is `height: 100vh` (min 620px) and has its own layered background. Content sits inside a hanging-scroll panel.

1. **Home: Cliff Above the Clouds.** Layers: sky, far mountains, near cliffs, swordsman (right third of the screen, like the character in Techfest's hero), mist. Big name in brush font on the left, one-line tagline, a seal-stamp button "Begin the journey". Floating leaves drift across.
2. **About: Bamboo Grove.** Bamboo layers (placeholder allowed). Three scroll panels like Techfest's second screen: *Class* (short bio), *About me* (center, larger, with 2-3 stat counters), *Current quest* (what the owner is working on or seeking).
3. **Projects: Pavilion.** Three to six project scrolls in a grid. Each has title, one line, tech tags, a "View code" seal button, and a live-link button if present. Data comes from `src/data/projects.js`.
4. **Skills: Weapon Rack.** Skills grouped as "techniques". Show as brush-stroke progress bars or grouped chips. Data from `src/data/skills.js`.
5. **Contact: Teahouse.** Short message, email button, social links, and a red seal stamp that "presses" down (scale 1.4 to 1 with a short shake) when the scene enters.

Placeholder content is fine (name "Your Name", lorem-style one-liners), but all of it must live in `src/data/` or a single `src/content.js` so the owner can edit text without touching components.

## 7. Scroll and Animation Spec (the important part)

**General**
- Lenis smooth scroll, `lerp: 0.1`.
- Each scene is **pinned** with ScrollTrigger for a scroll distance of about `+=1.5 * viewportHeight`, then released. Use `scrub: 0.6` (slight smoothing).
- Animate **only `transform` and `opacity`** (and `filter` sparingly). Never animate `top/left/width/height`.
- Add `will-change: transform` on moving layers; remove it when idle if possible.

**Parallax within a scene** (values are a starting point; tune by eye)
| Layer | Movement during scene | Scale |
|---|---|---|
| sky | `y: 0 to -20` | 1 to 1.04 |
| far mountains | `y: 0 to -60` | 1 to 1.08 |
| near cliffs | `y: 0 to -160` | 1 to 1.18 |
| swordsman | `y: 0 to -40` | 1 to 1.12 |
| mist | `x: -5% to 5%` | 1 |

This gives the "camera moves forward" feeling: nearer layers move and grow faster.

**Mist transition between scenes (signature effect, like Techfest's cloud pass)**
1. As a scene nears its end, a full-screen mist layer (`mist.webp`, stretched to cover, plus a pale paper-colored gradient) fades from opacity 0 to 1 and scales from 1 to 1.3. Near layers scale up quickly ("flying into the mist").
2. At peak mist (screen almost fully covered), the next scene's content swaps in under the mist.
3. The mist then fades out and the new scene's layers start from `scale: 0.9` and settle to `1`, so it feels like emerging from the clouds.
4. Implement it with one master GSAP timeline per scene boundary, tied to ScrollTrigger with `scrub`.
5. Between scenes, add a short wind gust: leaves and petals (`leaf.svg`) cross the screen diagonally, with randomized size, speed and rotation. Use a small pooled set (about 20 elements), not hundreds.

**Content reveals**
- Scroll panels unfold: `clip-path` or `scaleY` from the top rod, 0.6 s, `power3.out`.
- Text lines fade up 20px with 0.08 s stagger.
- Stat numbers count up once on first entry.

**Idle motion** (not scroll-linked, subtle)
- Swordsman's cloth and hair: gentle 3-4 px sway (CSS keyframes on a wrapper).
- Mist: very slow horizontal drift (60 s loop).
- Sun: slow pulsing glow.

**Loader**
- A short loading screen with an ink-brush circle (enso) that fills as images preload. Preload scene images with `Image()` and track progress. Fade out when the hero layers are ready. Minimum display 600 ms so it doesn't flash.
- Use a tiny blurred low-res placeholder for each large image if load is slow.

**Reduced motion**
- If `prefers-reduced-motion: reduce`: disable Lenis, pinning, parallax and leaves. Show scenes as normal stacked sections with simple fades. The site must remain fully usable.

## 8. Performance Requirements

- Lighthouse (mobile) Performance 85+ and Accessibility 95+ on the deployed site.
- Total initial load under 2.5 MB; lazy-load images for scenes after the first.
- Images have explicit `width`/`height` to avoid layout shift.
- Use `loading="lazy"` and `decoding="async"` for non-hero images.
- On screens narrower than 980px or devices with low memory, reduce parallax layers (skip far mountains) and disable leaves.
- No console errors or warnings in production build.

## 9. Accessibility and SEO

- Semantic HTML: `header`, `nav`, `main`, `section` with `aria-labelledby`, `footer`.
- All decorative images: `alt=""` and `aria-hidden="true"`. Meaningful images have real alt text.
- Visible keyboard focus (jade or seal outline, 3px). Docks and nav fully keyboard navigable.
- Skip-to-content link.
- Text contrast at least 4.5:1.
- `<title>`, meta description, Open Graph and Twitter tags, favicon (seal red square with initials), `theme-color`.

## 10. GitHub Pages Deployment

1. In `vite.config.js` set `base`:
   - If the repo is `username.github.io`: `base: '/'`.
   - If the repo has another name: `base: '/<repo-name>/'`.
   Read this from an environment variable `VITE_BASE` with a sensible default.
2. Reference public assets via `import.meta.env.BASE_URL` (never hard-coded `/assets/...`).
3. Single page, use hash anchors (`#about`) for in-page navigation. No client-side router.
4. Add `.github/workflows/deploy.yml` using the official Pages actions:

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

5. In `README.md`, tell the owner to set **Settings, Pages, Source: GitHub Actions**.
6. Add a `public/404.html` that redirects to the home page.

## 11. Project Structure

```
/
├─ index.html
├─ vite.config.js
├─ package.json
├─ README.md
├─ .github/workflows/deploy.yml
├─ public/
│  ├─ assets/ (layer images)
│  ├─ resume.pdf (placeholder)
│  └─ 404.html
└─ src/
   ├─ main.jsx
   ├─ App.jsx
   ├─ assets.js
   ├─ content.js (or data/*.js)
   ├─ styles/ (index.css, tokens.css)
   ├─ hooks/ (useLenis, useScrollScenes, usePreload)
   └─ components/
      ├─ Loader, HudLeft, HudRight, TopNav, Logo
      ├─ SceneLayers, MistTransition, Leaves
      └─ scenes/ (Home, About, Projects, Skills, Contact)
```

## 12. Build Order

1. Scaffold Vite + React, install GSAP and Lenis, set up tokens and fonts.
2. Prepare assets (slice sheet, remove checkerboard, export WebP). Create placeholders where needed.
3. Build the HUD (docks, nav, logo) with active-section tracking.
4. Build the Home scene with parallax layers and idle motion.
5. Build the mist transition and leaves, then wire all five scenes with pinning.
6. Build content panels for each scene.
7. Add loader, reduced-motion handling and the mobile layout.
8. Performance and accessibility pass, then SEO tags.
9. Add the deploy workflow and README, then run `npm run build` and `npm run preview` to test the production build with the correct `base`.

## 13. Acceptance Checklist

- [ ] Scrolling from Home to Contact passes through four mist transitions with no jumps or flicker.
- [ ] Parallax layers move at different speeds and feel smooth at 60 fps.
- [ ] Left dock highlights the correct scene and scrolls to it on click.
- [ ] Layout works at 360px, 768px, 1280px and 1920px widths.
- [ ] Reduced-motion mode is fully usable.
- [ ] No checkerboard pattern or white boxes visible around any image.
- [ ] Text is always readable (contrast and panels).
- [ ] No console errors in production; Lighthouse targets met.
- [ ] `npm run build` succeeds and the preview works under the GitHub Pages `base` path.
- [ ] All personal text, links and projects are editable from `src/content.js` or `src/data/`.
- [ ] README explains how to swap art, edit content, and deploy.

## 14. Placeholders the Owner Will Replace

Name, initials, tagline, bio, stats, current quest, project list (title, description, tags, repo link, live link), skills, social URLs, email, `resume.pdf`, and the five (later more) scene images.
