# CampusMate

Phase 1: an interactive 3D campus explorer. React, TypeScript, Vite, Three.js / React Three Fiber, Drei, GSAP, Zustand, React Router and Lucide. All assets are served locally.

## Run

Requires Node.js 22.12+.

```sh
npm install
npm run dev
# http://localhost:5173
npm test
npm run build
npm run preview
```

## Controls

- Left / Right: orbit between eleven modules.
- Up: explore the selected module. Down: return to the hero.
- Enter: open the selected preview. Escape: return home or dismiss a dialog.
- Wheel / trackpad, horizontal swipe and arrow buttons select modules.
- Campus index provides a keyboard-accessible alternative to 3D picking.
- Graphics settings: High (bloom, transmission, shadows), Balanced (active-card transmission), Low (shared lightweight glass). Ambient motion can be paused. System reduced motion disables idle movement and uses near-instant transitions.
- Use `/?fallback=1` to inspect the functional 2D fallback. Actual WebGL failure also activates it.

## Architecture

`src/app/App.tsx` owns the persistent scene, route synchronization and error boundary. Routes change the UI and scene targets without remounting Canvas.

`src/config/modules.ts` is the single source of module IDs, titles, paths, icons, descriptions, colors and features. `src/config/scene.ts` and `src/config/graphics.ts` centralize motion, hand asset, lighting and quality settings.

`src/stores/navigationStore.ts` owns discrete navigation state. GSAP interpolates the mutable orbital angle; render-loop transforms use delta-time damping without per-frame React updates. Inputs share this controller and its transition lock. Preview routes are `/modules/<slug>`.

`src/components/three` separates the rigged hand, reusable glass card, world and optional post-processing. The current CC0 anatomical hand is in `public/models/hand-anatomical.glb`; its generated skin maps and connected forearm are artistic approximations. Replace `graphics.hand.path` and adapt the bone map for a different rig. Asset provenance is in `ASSET_LICENSES.md`.

The generated studio environment is captured once. Shared card geometry and distant-card material reduce allocation; only the selected card uses transmission. DPR is capped by quality and lowers after a measured slow interval. Rendering pauses when the document is hidden. Fonts, icons, environment and model require no third-party runtime requests.

## Scope

Every destination is explicitly a **module preview**. There is no backend, login, database, real queue, marketplace, AI API or persistence of student data. Future functional modules should replace preview content while preserving the scene and navigation store.

Deploy `dist/` to a static host with SPA rewrites to `index.html` for deep links. See `PROJECT_STATUS.md` for verification and remaining limitations; `ASSET_LICENSES.md` for provenance.

Live on Vercel: https://campusmate-amber.vercel.app/. Vercel uses the root asset base and `vercel.json` rewrites module routes to the SPA entrypoint. To publish later changes, run `npx vercel --prod` from the linked project directory.

GitHub Pages remains available at `https://jayanthv-git.github.io/Campus-Mate/`; its workflow runs from `.github/workflows/deploy-pages.yml` on pushes to `main`, using `/Campus-Mate/` as the asset and router base.
