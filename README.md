# Wuxia Ink-Wash Scroll Portfolio

A cinematic, scroll-driven single-page developer portfolio inspired by wuxia ink-wash landscapes, featuring a fixed game-style HUD, hanging-scroll panels, seal-stamp actions, layered GSAP + ScrollTrigger parallax, Lenis smooth scrolling, and mist transitions between scenes.

## Tech Stack

- **Vite + React 18 + TypeScript**
- **GSAP + ScrollTrigger** (pinned scenes, parallax layers, boundary mist timelines, scroll reveals)
- **Lenis** (`lerp: 0.1`, synced with `ScrollTrigger.update` and `gsap.ticker`)
- **Self-hosted Fonts** via `@fontsource/ma-shan-zheng`, `@fontsource/noto-serif`, and `@fontsource/space-grotesk`
- **Plain CSS** with custom properties in `src/styles/tokens.css` and `src/styles/index.css`

## Quick Start

```bash
npm install
npm run dev
```

To test the production build locally (including a GitHub Pages subpath):

```bash
npm run build
npm run preview
```

On Windows PowerShell, to preview under a repository subpath:

```powershell
$env:VITE_BASE="/your-repo-name/"
npm run build
npm run preview
```

## Customizing Content

All personal text, links, projects, and skills are separated from components:

- **Owner info, bio, stats, quest, and contact copy:** edit `src/content.js`
- **Project scrolls:** edit `src/data/projects.js`
- **Skill techniques:** edit `src/data/skills.js`
- **Resume PDF:** replace `public/resume.pdf` with your own PDF resume
- **Contact form (optional):** set `VITE_FORMSPREE_ENDPOINT` in your `.env` or GitHub repository variables to enable an inline Formspree form alongside the `mailto:` button

## Swapping Scene Artwork

All image paths, dimensions, and blend fallbacks are centralized in `src/assets.js`, pointing to `public/assets/`:

| File | Scene Layer | Alpha Transparency |
|---|---|---|
| `sky-dawn.webp` | Dawn sky & sun | No |
| `mountains-far.webp` | Far misty karst peaks | Yes |
| `cliffs-pines.webp` | Near dark cliffs & pines | Yes |
| `swordsman.webp` | Robed swordsman silhouette | Yes |
| `mist.webp` | Drifting & transition mist | Yes |
| `bamboo.webp` | About scene bamboo grove | Yes |
| `pavilion.webp` | Projects scene pavilion | Yes |
| `weapons.webp` | Skills scene weapon rack | Yes |
| `teahouse.webp` | Contact scene teahouse | Yes |
| `seal.svg` | Animated red seal stamp | Vector |
| `leaf.svg` | Wind-gust leaf particle | Vector |

> **Note on soft-edged or opaque custom art:** If you replace a foreground asset with artwork that lacks a clean alpha channel (such as soft mist or distant ink mountains on a cream background), set `blendMultiplyFallback: true` for that entry in `src/assets.js` so it blends over `--paper` via `mix-blend-mode: multiply`.

If you regenerate the default WebP assets from `scripts/generate-assets.mjs`, run:

```bash
node scripts/generate-assets.mjs
```

## Deploying to GitHub Pages

1. Push this repository to GitHub on the `main` branch.
2. In your GitHub repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Check `vite.config.js`:
   - If your repository is `<username>.github.io`, `VITE_BASE` defaults to `'/'`.
   - If your repository has another name (e.g. `portfolio`), set `VITE_BASE=/portfolio/` as a repository variable or update the default in `vite.config.js`.
4. Every push to `main` triggers `.github/workflows/deploy.yml`, which builds `dist/` and deploys automatically.

