# Kaizen Garden: 1% Better Every Day

An interactive 3D Kyoto Zen courtyard and mindful habit tracker built around **Kaizen**: small, guilt-free daily wins that compound over time (`1.01^n`).

> **Live Demo:** https://kaizen-garden-v2.netlify.app/
> **GitHub Pages Migration:** `.github/workflows/deploy.yml` and Vite `base: '/kaizen-garden-v2/'` are configured for `https://timboslicedmg.github.io/kaizen-garden-v2/`. `netlify.toml` is flagged for removal once the GitHub Pages deployment is verified.

## Tech Stack

- **Framework:** React 19, TypeScript, Vite (modular architecture)
- **Styling:** Tailwind CSS (`@tailwindcss/vite`) with dual Day/Night CSS design tokens
- **3D & WebGL:** Three.js via `@react-three/fiber` and `@react-three/drei`
- **Motion & Camera:** GSAP for camera preset choreography, bonsai bounce, and view transitions
- **Audio:** Procedural Web Audio API Zen sound engine (water drops, filtered sand rake noise, pentatonic chimes, evolution chords)
- **Icons:** `lucide-react`

## Key Technical Highlights

- **Interactive 3D Kyoto Zen Courtyard:**
  - **7-Stage Evolving Bonsai Tree** crafted with `CatmullRomCurve3` / `TubeGeometry` branches, swaying canopy cloud pads, cherry blossom blooms (Lv 6+), and glowing celestial orbs (Lv 7).
  - **Procedural Raked Sand Textures:** Dynamically generated diffuse & bump `CanvasTexture` maps supporting three rake patterns (*Ripples*, *Waves*, *Spiral*) across both Day and Night themes, properly disposed on pattern/theme switches.
  - **8 Unlockable Interactive 3D Relics:** Tsukubai water basin with animated ripple, Yukimi stone lantern with night `pointLight`, mini koi pond with swimming koi, watercolor stone, torii notebook shrine, steaming cast-iron kettle, matcha tea tray, and instanced floating sakura petals.
  - **60fps Performance Discipline:** Clamped `<Canvas dpr={[1, 2]}>`, `InstancedMesh` for pebbles, moss tufts, stars, fireflies, blossom petals, and watering droplets, plus lightweight `1024x1024` shadow maps.
  - **GSAP Camera Choreography:** Smooth damped `OrbitControls` paired with GSAP tweened camera presets (`Courtyard`, `Bonsai`, `Pond & Basin`, `Lantern`, `Hearth`).
- **Procedural Web Audio Engine:** Zero external audio file requests. Synthesizes soothing water drops, bandpass-filtered gravel raking, pentatonic habit chimes, and evolution chords with a persisted mute toggle.
- **Full Offline-First Persistence:** Backwards-compatible with `kaizen_garden_prod_v2` `localStorage` data, featuring defensive deep-merging, automatic daily rollover, undo toast stack, Low-Energy Mode, Rest Day Shield, 10-Minute Spark Quest timer, 30-day consistency heatmap, and portable JSON import/export.
- **Blender Asset Ready:** Static `.glb` models, baked textures, or audio files can be placed in `public/assets/` and loaded via `useGLTF` inside the existing `<Suspense>` boundary.

## Project Structure

```text
public/assets/              # Optional static Blender .glb models, textures & audio
src/
  components/
    scene/                  # R3F 3D Kyoto courtyard, Bonsai, relics, sand textures, camera rig
    ui/                     # Header, MobileNav, StatusBar, RelicsStrip, views, modals, toast
  data/                     # Typed constants, defaults, and localStorage persistence helpers
  hooks/                    # useKaizenState, useAudioEngine, useSparkTimer
  types/                    # Shared strict TypeScript interfaces
```

## Local Setup

```bash
npm install
npm run dev
```

To type-check and build for production:

```bash
npx tsc --noEmit
npm test
npm run build
npm run test:e2e
```

## Measured Results

Measured from `npm run build` (Vite 8.4.4, 2,811 modules, 667 ms):

| Asset | Raw Size | Gzip Size |
| --- | ---: | ---: |
| `dist/index.html` | 0.49 kB | 0.32 kB |
| `dist/assets/index-BDE1NYYW.css` | 26.03 kB | 5.76 kB |
| `dist/assets/index-Cq7SysK9.js` | 1,407.96 kB | 397.53 kB |

Verification baseline:
- **TypeScript:** `npx tsc --noEmit` with `@total-typescript/ts-reset` enabled (exit 0)
- **Unit & RTL tests:** 7 passed (`src/data/statePersistence.test.ts`, `src/components/ui/StatusBar.test.tsx`)
- **Playwright + axe-core:** 1 passed (`e2e/smoke.spec.ts`, `reducedMotion: 'reduce'`, WCAG 2.0/2.1 A/AA tags, 0 violations, 0 uncaught page errors)
- **Hosting migration:** Prepared `.github/workflows/deploy.yml` and `base: '/kaizen-garden-v2/'` in `vite.config.ts`; remove `netlify.toml` after verifying the GitHub Pages URL.
