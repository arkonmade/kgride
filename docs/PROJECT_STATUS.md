# KGRide | Arkon Studio

## Decision pending

Phase 4.8 is the current product review within Expanded Kigali Coverage. Phases 1 through 3 were accepted. The seven-phase sequence in [ROADMAP.md](ROADMAP.md) remains locked. The current 25 square kilometres are available for owner review. Downtown is paused. Phase 5 requires separate written approval. No release or deployment is authorized.

## What a rider can do

- Search mapped places, inspect the aerial map, rotate, zoom, pan, select a nearby rideable road and descend. The ride button waits for tile readiness and collision checks. Reduced motion is available.
- Pedal, steer and brake via keyboard or on-screen controls. Slopes affect speed. The cockpit supports free look. A compass minimap and HUD show roads, bearings, position, proximity and grade.
- Enable synthesized cycling, air and foliage sounds, adjust volume, pause, restart, return to overview, change graphics settings, toggle fullscreen and share a starting location.

## World and engineering

400 connected tiles cover the Kimihurura pilot and central, northern and eastern extensions through Kacyiru, Nyarutarama and Remera. KG 2 Avenue remains the 430.87 m fixture. Kigali Heights, the Convention Centre, the golf district, Amahoro and BK Arena are useful search and orientation checks. This is partial coverage of Kigali.

Python processes open geographical sources. TypeScript, native Three.js and Vite render terrain, roads, buildings, landmarks and instanced vegetation. The browser uses centre-first streaming, coarse previews, compact indexed meshes and bounded worker caches. [Architecture](ARCHITECTURE.md) and [asset register](ASSETS.md) distinguish mapped inputs from estimated materials, rooflines, frontage, vegetation and architectural detail. No additional imagery or model rights were assumed.

## Readiness

Verified on automated Edge runs including mobile viewport checks. Warm tile processing met 250 ms p95 on three runs. Isolated startup and switching frame p99 exceeded the required limits. Main heap samples and retained buffer estimates are partial memory measures. Physical desktop and phone validation, auditory quality, user recognition and visual acceptance are open. Repeated facades, sparse forecourts and compressed minimap labels affect immersion. No traffic, pedestrians, multiplayer or citywide route planner.

Run npm.cmd run dev and open the localhost URL. See [benchmark and device instructions](PERFORMANCE.md). Local evidence requires ignored captures. [Welcome](http://127.0.0.1:5173/data/phase48-welcome.png) | [KG 2](http://127.0.0.1:5173/data/phase48-ride.png) | [Arena](http://127.0.0.1:5173/data/arena-aerial.png) | [Landing](http://127.0.0.1:5173/data/phase48-arrival.webm) | [Cycling](http://127.0.0.1:5173/data/phase48-freelook.webm)

## History and recommendation

[4.7 recovery and optimization](reports/PHASE_4_7_REPORT.md) | [4.8 runtime and product review](reports/PHASE_4_8_REPORT.md)

Review the existing map on physical devices before authorizing more development. Prefer closing Phase 4 at current coverage with explicit performance exceptions if the interruptions are tolerable. Otherwise bound further work to the specific device and interaction that blocks play. Neither decision automatically unlocks Phase 5.
