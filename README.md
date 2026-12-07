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

`src/config/modules.ts` is the single source of module IDs, titles, paths, icons, descriptions, colors and features. `src/config/scene.ts` centralizes hand, motion and quality settings.

`src/stores/navigationStore.ts` owns discrete navigation state. GSAP interpolates the mutable orbital angle; render-loop transforms use delta-time damping without per-frame React updates. Inputs share this controller and its transition lock. Preview routes are `/modules/<slug>`.

`src/components/three` separates the rigged hand, reusable glass card, world and optional post-processing. The hand is a local 94 KB rigged mesh. Its flat WebXR skeleton is converted into finger chains and posed; the original wrist mesh is extended continuously into a stylized forearm. Replace `handConfig.path` and adapt the bone map if a new asset uses different joint names.

The generated studio environment is captured once. Shared card geometry and distant-card material reduce allocation; only the selected card uses transmission. DPR is capped by quality and lowers after a measured slow interval. Rendering pauses when the document is hidden. Fonts, icons, environment and model require no third-party runtime requests.

## Scope

Every destination is explicitly a **module preview**. There is no backend, login, database, real queue, marketplace, AI API or persistence of student data. Future functional modules should replace preview content while preserving the scene and navigation store.

Deploy `dist/` to a static host with SPA rewrites to `index.html` for deep links. See `PROJECT_STATUS.md` for verification and remaining limitations; `ASSET_LICENSES.md` for provenance.
