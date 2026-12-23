# Kaizen Garden: Project Guidelines

## Project Overview
- **Name:** Kaizen Garden (V2)
- **Type:** Interactive 3D Kyoto Zen Courtyard & Habit Tracker (React 19 + TypeScript + Vite + R3F + GSAP + Web Audio)
- **Live URL:** https://kaizen-garden-v2.netlify.app/
- **Obsidian Doc:** `DevVault/01_Projects/kaizen-garden/kaizen-garden.md`

## Local Commands
- Dev server: `npm run dev`
- Lint: `npm run lint`
- Typecheck & build: `npx tsc --noEmit && npm run build`
- Preview production bundle: `npm run preview`

## Project-Specific Notes
- Follow root `AGENTS.md` for V2 stack engineering, R3F performance, Web Audio, and GSAP UI/UX rules, and log architecture/config decisions in its **Agent Update Log**.
- **Anti-Hallucination & Grounding Check (Strict):** Verify all file paths, symbols, package versions, schemas, env vars, and API signatures against actual files or tools before referencing them; never claim tests, builds, or visual checks passed without running them in the current turn; state unknowns explicitly instead of guessing.
- Never use em-dashes, en-dashes, or double-dash prose punctuation in any UI copy, strings, comments, or documentation. Use commas, periods, colons, parentheses, or a single hyphen (`-`) instead.
- Keep `kaizen_garden_prod_v2` `localStorage` persistence backwards-compatible.
- Place any static Blender `.glb` assets in `public/assets/` and preload via `useGLTF.preload()`.
- Batch commits to `main` and use `[skip netlify]` for docs-only updates to conserve Netlify credits.
