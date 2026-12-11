# Ink & Time — Hamza Qazi

Portfolio site for hand-inked history animation: 2D ink, toon-shaded 3D, retention editing.

- **Stack:** Vite + vanilla JS, Three.js (loaded only when the 3D section is near).
- **Design:** editorial "illustrated history book" system — paper `#F1EBDD`, ink `#16130F`, vermilion `#A82C1A`; Libre Bodoni / Public Sans / IBM Plex Mono.
- **Sections:** hero, selected episodes (storyboard viewer), 3D forge (procedural toon helmets with boiling outline), rate card, 6-day process, estimate builder (mailto brief), contact.

```bash
npm install
npm run dev      # local dev server
npm run build    # static site in dist/
```

## Design tokens

Colours, fonts, layout and motion live in `design/tokens.json` (primitive → semantic → component, plus a `.dark` theme used by the 3D and contact sections). After editing it, regenerate the CSS:

```bash
npm run tokens   # writes src/tokens.css
```

## Banners

`assets/banners/ink-and-time/` holds the exported share images (1200×630) and the YouTube channel banner (2560×1440, text inside the 1546×423 safe area). Their HTML sources are in `design/banners/`, styled with the same tokens. `public/og.jpg` is the editorial share image.

## Deploy

Every push to `main` builds and publishes the site to GitHub Pages (`.github/workflows/deploy.yml`) at https://hamza-qzi.github.io/3d-websites1/. `dist/` is a plain static site, so it can also be hosted anywhere else.

Includes the [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) Claude Code skills (MIT) in `.claude/skills/`: `ui-ux-pro-max`, `design`, `design-system`, `ui-styling`, `brand`, `banner-design` and `slides`. They load automatically in Claude Code sessions on this repo. The `design` skill's logo/CIP image generators call external image APIs and only run if you provide your own API keys.
