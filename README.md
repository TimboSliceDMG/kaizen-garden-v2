# Kaizen Garden — 1% Better Every Day

An interactive 3D Kyoto Zen courtyard and mindful habit tracker built around **Kaizen**: small, guilt-free daily wins that compound over time (`1.01^n`).

> **Live Demo:** _Add your deployed URL here (Vercel / Netlify)_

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
- **Procedural Web Audio Engine:** Zero external audio file requests—synthesizes soothing water drops, bandpass-filtered gravel raking, pentatonic habit chimes, and evolution chords with a persisted mute toggle.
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
npm run build
```
