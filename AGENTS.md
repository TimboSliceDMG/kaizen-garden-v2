# AGENTS.md: TimboMakes V2 Stack Engineering & Game Feel Rules

> **Purpose:** Reference guide for AI coding agents (Antigravity, Cursor, etc.) working on React + TypeScript, Vite, Tailwind CSS, Three.js / R3F, GSAP, Web Audio API, and Blender projects. Enforce these standards on every feature, refactor, and polish pass.

---

## 1. Tech Stack Overview
- **Core:** React + TypeScript (strict), Vite
- **Styling & UI:** Tailwind CSS, GSAP (`useGSAP()`, `gsap.timeline()`)
- **3D & Games:** Three.js, React Three Fiber (R3F), `@react-three/drei`, `@react-three/postprocessing`
- **Audio:** Web Audio API (zero-dependency procedural SFX & spatial audio)
- **Assets:** Blender → `.glb` (Draco/Meshopt + ORM-packed PBR textures)

---

## 2. Three.js / R3F Architecture & Performance
- **Zero React Re-Renders in `useFrame()`:** Mutate refs directly inside `useFrame`. Never call `setState` inside the render loop. Always clamp `delta` (`Math.min(delta, 0.05)`) to prevent tunneling on tab switches.
- **Instancing & Pooling:** Use `THREE.InstancedMesh` or object pooling for bullets, particles, debris, foliage, and floating numbers to minimize draw calls and prevent GC stutters.
- **Resource Cleanup:** Dispose manually created geometries, materials, and textures on unmount. Use `dispose={null}` when sharing assets across instances.
- **Config-First Tuning:** Centralize all game-feel constants (hitstop ms, shake trauma, coyote time, jump buffer, gravity, damping) in a single typed `GAME_CONFIG` object (`src/data/`) so they can be tuned easily without hunting through components.
- **Finite State Machines (FSM):** Manage character, enemy, and UI flows via explicit typed state unions (`'idle' | 'running' | 'attacking' | 'hit' | 'dead'`), not tangled boolean flags.

---

## 3. AAA Game Feel & "Juice" Standards
- **Hitstop (Impact Freeze):** Multiply `delta` by a global `timeScale` ref (set to `0` for `50-100ms` on heavy impacts) while keeping camera shake and UI animations unscaled.
- **Trauma-Based Screen Shake:** Apply exponential-decay trauma shake using Perlin/simplex noise to the **camera offset** (never overwrite the base follow position).
- **Camera Rig:** Use `THREE.MathUtils.damp` or drei `CameraControls` for smooth follow and directional look-ahead.
- **Input Forgiveness (The 3Cs):** Track `coyoteTimer` (`100-150ms` after leaving a ledge) and `jumpBufferTimer` (`100-150ms` before landing) using refs in `useFrame`. Support variable jump height (cut upward velocity on early release) and subtle apex gravity reduction.
- **Hit Feedback:** Trigger a brief solid-white emissive hit flash (`4 frames`), directional knockback impulse with friction decay, and micro-particles on every hit/landing.

---

## 4. Blender → R3F Visual & Post-Processing Pipeline
- **GLTF Pipeline:** Expect `.glb` models with Draco/Meshopt compression and KTX2/WebP textures. Load via `useGLTF` with `.preload()`.
- **PBR Channel Packing:** Use ORM-packed textures (R = Ambient Occlusion, G = Roughness, B = Metallic) alongside Albedo and Normal maps.
- **Lighting & Grounding:** Always include drei `<Environment>` (HDRI or `<Lightformer>` panels) for IBL reflections and `<ContactShadows>` to ground objects without expensive shadow maps.
- **Post-Processing:** Use `@react-three/postprocessing` with `<Bloom mipmapBlur luminanceThreshold={1.0} />`, `ACESFilmicToneMapping`, and `toneMapped={false}` on intentional emissives. Add `<fogExp2>` for depth cues, subtle `<Vignette>`, and brief `<ChromaticAberration>` spikes on heavy hits/boosts.
- **Custom Shaders:** Prefer lightweight `ShaderMaterial` or `onBeforeCompile` hooks for Fresnel rim glow, dissolve transitions, and hit flashes.

---

## 5. Web Audio API Standards
- **AudioContext Lifecycle:** Resume a suspended `AudioContext` on the first user gesture. Route all audio through a `Master GainNode` → `DynamicsCompressorNode` to prevent clipping.
- **Layered Procedural SFX:** Build impacts from a pitch-swept sine/triangle `OscillatorNode` (low-end thump) layered with a bandpass-filtered white-noise `AudioBuffer` (sharp transient), shaped with `exponentialRampToValueAtTime`.
- **Anti-Fatigue & 3D Audio:** Apply `±10%` random `playbackRate` / frequency jitter on repeated footsteps, hits, and UI ticks. Use `HRTF` `PannerNode` tied to the camera listener for directional 3D audio.
- **Ducking:** Briefly duck background music gain during critical SFX, explosions, or pause overlays.

---

## 6. React, Tailwind CSS & GSAP UI/UX Polish
- **GSAP Lifecycle:** Wrap all GSAP animations in `useGSAP()` for automatic React cleanup. Choreograph intros, transitions, and modals with `gsap.timeline()` using `power3.out`, `power4.out`, or `back.out(1.4)` easing (never linear).
- **GPU-Only & Non-Blocking HUD:** Set `pointer-events-none` on full-screen HUD wrappers (`pointer-events-auto` on interactive controls). Animate only `transform` and `opacity`.
- **Diegetic & Trailing Feedback:** Use drei `<Html transform occlude>` for diegetic world-space UI, and include a delayed "ghost/trailing" bar behind health/progress meters that drains `300ms` after primary value drops.
- **Accessibility:** Respect `prefers-reduced-motion` in GSAP timelines and provide toggles/sliders for **Screen Shake intensity** and **Flash reduction**.
- **Copy & Punctuation Discipline (Strict):** NEVER use em-dashes (`\u2014`), en-dashes (`\u2013`), or double-dash (`--`) prose punctuation in any UI copy, strings, comments, docs, or markdown. Always use commas, periods, colons, parentheses, or a single standard hyphen (`-`) instead.

---

## 7. Verification & Anti-Hallucination Check (Strict)
- **Anti-Hallucination & Grounding Check:** Always verify file paths, symbol names, exports, package versions, DB schemas, env vars, and external API signatures from actual files or tools before referencing them. Never claim a typecheck, test, build, or visual check passed without running it in the current turn, and explicitly flag unknowns instead of guessing or fabricating placeholders.

---

## 8. Agent Update Log
*(Append project-specific decisions, tuned `GAME_CONFIG` values, asset paths, or new conventions below.)*

- **2026-12-21:** Initial V2 stack rules added and baseline audit run:
  - **Already in place:** `InstancedMesh` for pebbles, moss, stars, fireflies, petals, and droplets; procedural Web Audio Zen engine; GSAP camera preset transitions; responsive non-blocking HUD.
  - **Polish backlog identified:** Add `Math.min(delta, 0.05)` clamping in `useFrame` loops, route Web Audio through `Master GainNode` → `DynamicsCompressorNode`, adopt drei `<Environment>` + `<ContactShadows>` and optional `@react-three/postprocessing` (`<Bloom>` + `ACESFilmicToneMapping`), wrap GSAP in `useGSAP()`, and respect `prefers-reduced-motion`.
