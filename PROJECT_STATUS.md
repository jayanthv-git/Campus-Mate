# CampusMate · Phase 2 Handover

## Completed Phase 1 Features (Preserved)
- Persistent React Three Fiber Canvas (`src/app/App.tsx`, `src/components/three/Scene.tsx`) with lazy-loaded post-processing (`CinematicEffects.tsx`).
- Locally licensed rigged pointing hand (`src/components/three/HandModel.tsx`, `public/models/hand-right.glb`), studio reflection environment, contextual lighting, and fingertip shader glow.
- Eleven orbital 3D liquid-glass cards (`src/components/three/GlassCard.tsx`) driven by Zustand (`src/stores/navigationStore.ts`) + GSAP (`sceneMotion`).
- Pointer raycasting, cursor tracking, keyboard shortcuts (`ArrowLeft`/`Right`/`Up`/`Down`, `Enter`, `Escape`), wheel/touch swipe on `/` explorer, rapid-input locking, 2D fallback (`/?fallback=1`), and reduced-motion support.

## Completed Phase 2 Features
- **Shared Design System**: Design tokens in `src/styles/tokens.css` (Obsidian `#080911`, Midnight `#17152B`, Electric Violet `#7857FF`, Ice Blue `#85CAFF`, Pearl White `#E8E5F2`, typography, spacing, radii, glass opacities/reflections, shadows, motion) + reusable component styles in `src/styles/glass.css`.
- **Reusable Liquid-Glass Component Library (`src/components/glass/`)**: `GlassPanel`, `GlassCard`, `GlassButton`, `GlassIconButton`, `GlassInput`, `GlassSearch`, `GlassSelect`, `GlassModal`, `GlassDrawer`, `GlassTabs`, `GlassTooltip`, `GlassDropdown`, `GlassToggle`, `GlassTable`, `GlassProgress`, `GlassNotification`, `GlassAvatar`, `GlassSkeleton`, `EmptyState`, `ErrorState`, `ModuleHeader`, `ModuleShell`, `SectionTransition`.
- **Global Application Shell (`src/components/layout/AppShell.tsx`)**: CampusMate branding, `⌘K`/modal global search, horizontal module navigation strip, unread notifications dropdown, student profile menu, back-to-explorer control, breadcrumbs, and responsive mobile drawer.
- **Seamless 3D-to-Interface Transitions**: `sceneMotion.moduleView` + `useNavigation.setModuleView(0|1)` smoothly frames the selected 3D card, spreads surrounding cards outward, dims lighting/opacity (`.scene.is-module-view`), and restores the homepage orbit on return while preserving `activeIndex`. `useInteraction.ts` keeps pointer tracking active everywhere and scopes orbital wheel/arrow hijacking to `/` only.
- **Eleven Complete Module Interfaces (`src/modules/`)**:
  1. `student-dashboard` → `src/modules/dashboard/StudentDashboard.tsx`
  2. `campus-navigator` → `src/modules/navigator/CampusNavigator.tsx`
  3. `event-radar` → `src/modules/events/EventRadar.tsx`
  4. `senior-junior-connect` → `src/modules/mentorship/SeniorJuniorConnect.tsx`
  5. `skillswap` → `src/modules/skillswap/SkillSwap.tsx`
  6. `lost-and-found` → `src/modules/lost-found/LostAndFound.tsx`
  7. `voice-of-students` → `src/modules/suggestions/VoiceOfStudents.tsx`
  8. `campus-exchange` → `src/modules/exchange/CampusExchange.tsx`
  9. `ai-campus-assistant` → `src/modules/assistant/AICampusAssistant.tsx`
  10. `smart-canteen-queue` → `src/modules/canteen/SmartCanteenQueue.tsx`
  11. `green-campus-challenge` → `src/modules/sustainability/GreenCampusChallenge.tsx`
- **Auth, Profile & Admin Interfaces (`src/pages/`)**:
  - `/login`, `/register`, `/forgot-password`, `/create-profile` → `src/pages/auth/AuthPages.tsx`
  - `/profile` → `src/pages/profile/StudentProfilePage.tsx`
  - `/admin` → `src/pages/admin/AdminDashboardPage.tsx`
- **Typed Demo Data & Store**: `src/types/campus.ts`, `src/data/demo/*.ts`, `src/stores/campusStore.ts`.

## Entry Points & Key File Locations
- **App & Router**: `src/app/App.tsx` (lazy-loads all 11 modules & pages inside `AppShell`).
- **3D Engine**: `src/components/three/Scene.tsx`, `HandModel.tsx`, `GlassCard.tsx`, `CinematicEffects.tsx`.
- **Navigation & Interaction**: `src/stores/navigationStore.ts`, `src/config/modules.ts`, `src/config/scene.ts`, `src/hooks/useInteraction.ts`.
- **Design System & Glass UI**: `src/styles/tokens.css`, `src/styles/glass.css`, `src/components/glass/index.ts`.
- **Demo Data & Local State**: `src/types/campus.ts`, `src/data/demo/*.ts`, `src/stores/campusStore.ts`.

## Module Route Paths
- `/` — Spatial 3D Hero & Explorer
- `/modules/student-dashboard`
- `/modules/campus-navigator`
- `/modules/event-radar`
- `/modules/senior-junior-connect`
- `/modules/skillswap`
- `/modules/lost-and-found`
- `/modules/voice-of-students`
- `/modules/campus-exchange`
- `/modules/ai-campus-assistant`
- `/modules/smart-canteen-queue`
- `/modules/green-campus-challenge`
- `/login`, `/register`, `/forgot-password`, `/create-profile`, `/profile`, `/admin`

## Known Bugs, Limitations & Demo-Only Features
- **Demo Data Only**: All timetables, announcements, campus map geometry, events, mentor match scores, SkillSwap compatibility scores, lost-and-found notices, suggestions, marketplace listings, canteen queue tokens/wait times, sustainability points, notifications, and admin tables operate strictly in local memory (`campusStore.ts`) and reset on full page reload.
- **No Real Auth or Payments**: `/login`, `/register`, and `/forgot-password` simulate local validation/sessions only (no Supabase Auth yet). Campus Exchange and Smart Canteen Queue have no payment integration.
- **Unresolved Asset Limitations**: Uses Phase 1 artistic low-poly WebXR hand (`public/models/hand-right.glb`). Campus Navigator uses a fictional SVG blueprint until actual campus coordinates are supplied. Event/canteen/marketplace cards use gradient surfaces and optional local `FileReader` image previews rather than hosted media assets.
- **Live Browser Verification**: Phase 2 TypeScript compilation (`tsc -b`), production Vite bundle (`vite build`), and unit tests (`npm test`) ran and passed after final edits; interactive visual QA in a live browser across all 11 routes at 1440px/1280px/tablet/mobile was not re-run in this session.

## Phase 3 Implementation Requirements
1. **Service Layer Replacement**: Extract data operations out of `src/stores/campusStore.ts` into typed service modules (`src/services/`) backed by real APIs/Supabase tables (Phase 3/4) while preserving `src/types/campus.ts` contracts.
2. **Campus Navigator Dijkstra Engine**: Replace `computePreviewRoute` in `CampusNavigator.tsx` with a dedicated shortest-path & accessible-route service over `CampusLocation` and `CampusPath` (supporting step-free filter toggles and real campus coordinates).
3. **Mentor & SkillSwap Matching**: Implement real compatibility scoring algorithms for `SeniorJuniorConnect` and complementary skill graph matching for `SkillSwap`.
4. **Persistence & File Uploads**: Replace local `FileReader` data URLs in `LostAndFound` and `CampusExchange` with cloud storage uploads; wire real event capacity & canteen queue state updates.
5. *(Phase 4)* Connect Supabase Auth, cryptographic anonymous submission relay for Voice of Students, role-based Admin RLS, and a server-side AI adapter for `AICampusAssistant`.

## Commands
- `npm install`
- `npm run dev` → http://localhost:5173
- `npm test` → runs `node --test tests/*.test.mjs`
- `npm run build` → runs `tsc -b && vite build`
- `npm run preview` → serves production build locally
- Test 2D fallback: `/?fallback=1`

## Graphics overhaul — checkpoints A–D (2026-12-08)
- Captured and inspected the existing homepage before editing. Current full module/profile/auth/admin interfaces and route/input contracts preserved; backups of touched original graphics files in `.checkpoints/graphics-before/`.
- A: centered two-line hero; centered hand/orbit; bottom glass capsule CTA; profile control; responsive optical controls.
- B: CC0 MakeHuman-derived anatomical hand replaces the WebXR mesh; posed finger rig, warm nonmetal skin, procedural skin/roughness/bump detail; CC0 local studio HDRI; thicker beveled glass and solid rounded-stroke icons.
- C: procedural layered haze, fingertip rays/point light, iridescent edge ribbons, thin orbital trails and eleven contextual effect variants. Lower quality simplifies effects.
- D: independent float phases and rotations, damped spring positions, finger micro-articulation, cursor wrist response, selection lighting pulse, preserved module-view transitions.
- Only the written brief was attached. No concept image/current screenshot/reference recording was available to compare. New hand has no photographic skin textures; generated detail is an approximation, not a photoreal scan.
- E: inspected production rendering at 1440×900, 1920×1080, a laptop viewport and 390×844; mobile had no horizontal overflow. Arrow-key orbit and a full module route/return were exercised. Browser sample measured 60 FPS at 1440×900 on the test machine; this is not a device-wide performance guarantee. High and Low graphics modes were exercised; a Low-mode null-ref error found in testing was fixed.
- Final local checks: `npm test` passed 4/4 and `npm run build` passed. The Three engine bundle is 1.29 MB raw / 368 KB gzip; Vite reports a chunk-size warning.
- GitHub Pages deployment workflow: `.github/workflows/deploy-pages.yml` builds the app with `/Campus-Mate/` base and publishes `dist/`; `src/app/App.tsx` applies that base to React Router. `404.html` mirrors the entrypoint so deep routes render on refresh, although GitHub Pages returns HTTP 404 for those direct requests.
- Remaining visual limits: no supplied concept or reference recording was available for parity assessment; hand texture detail is procedural rather than photographic; lighting rays approximate volumetrics.

## Live deployment
- Vercel production: https://campusmate-amber.vercel.app/ (`campusmate` project under `jayanthv-git`). Production alias is public; generated deployment URLs use Vercel authentication.
- `vercel.json` sets Vite, `dist`, and SPA deep-link rewrites. Deploy future changes from the linked checkout with `npx vercel --prod`.
- Production deployment `741KzQ5uqbwP68xLK6HJZ2HcKaBn` reached `READY`. The public homepage and `/modules/campus-exchange` returned HTTP 200; 3D model and HDR environment assets are included in the deployment.
