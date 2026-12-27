# KGRide | Product pivot and limited vehicle slice

## 1. Executive summary
Local review ready. Two selectable rides share Kigali roads. Both phases await owner acceptance.

## 2. Objectives and approved scope
Retire reconstruction work, preserve the usable city, and demonstrate vehicles, riders and both perspectives. No Phase 3 work authorized.

## 3. Starting project state
1b133be was followed by 008e506 containing only owner HTML changes. Clean index and working tree including untracked inspection. Recorded index.html blob a1705f918361f77a9f85d0f63fc28d5659afd517. Read governance, status, architecture, roadmap, earlier work and inspected runtime, offline tools and packaging.

## 4. Implementation completed
[Cleanup inventory](../CODEBASE_CLEANUP.md). Removed three development labs. Retained reusable placement checks. Added model previews, articulated riders, different speed and cornering responses, motor sound component, front probe, instant perspective control, FOV and arm adjustments.

## 5. Current user capabilities
Choose a vehicle before descent, navigate, accelerate, steer, brake, look around, switch camera while moving and switch rides while stationary in Pause. Local AI, exploration, audio and touch remain available.

## 6. Missing or incomplete functionality
Single player only. Cars and buses remain AI. Multiplayer, accounts, invitation links, Find Me, The Chase, racing, coins, advertising and payments are excluded. No expanded geography, photography assignment or release.

## 7. Product vision alignment
[Product](../PRODUCT_VISION.md), [design](../GAME_DESIGN.md) and [modes](../GAME_MODES.md). Gameplay, visual consistency and repeat encounters replace architectural acceptance gates.

## 8. Architecture and technical decisions
[Vehicle](../VEHICLE_ARCHITECTURE.md) and [camera](../CAMERA_SYSTEM.md) modules consume local ride state. Batched geometry by moving joint allows animation. Lazy previews avoid startup GPU allocations. [Future rooms](../MULTIPLAYER_ARCHITECTURE.md) propose authoritative WebSockets with Colyseus. No transport installed. [Rewards](../PLAYER_PROGRESSION.md) and [ads](../ADVERTISING_MODEL.md) are proposals only.

## 9. Before and after measurements
[Full results](../PERFORMANCE.md). Raw JS 812580 to 821796 bytes. Full dist 9457231 to 9467745 bytes. Desktop frame p95 18.2 to 19.6 ms. Portrait 18.0 to 17.9 ms. In the recorded sequential ride the speed display rose from 28 to 32 and 62 to 72 km/h around switching. Different street positions preclude a controlled acceleration comparison.

## 10. Testing methodology and hardware
Local Windows machine, headless Edge, SwiftShader allowed. No hardware GPU attribution. Fresh page contexts for timing. Screen size and touch emulation cannot validate real mobile thermals. Baseline and results under ignored data/pivot-*.json.

## 11. Passed, failed and unperformed tests
Production TypeScript and Vite passed with the existing large Three.js chunk warning. Seven placement cases, lab denial, production motorcycle, gesture controls, motion lockout, camera changes, video decode and explore.mjs 69 passed. validate5.mjs covered 400 tiles, 8338 border samples, 41 shared segments, activity, lane tests, district, smoke, HTTP 503 and malformed tile recovery, cycling and KG 2. Final ride stopped at the mapped closure after 998.04 m across six tiles with frame p95 16.8 ms. Initial recorder helper lacked mkdirSync import, fixed and rerun. An initial nonnumeric explore label skipped branches, repeated with 69. No configured lint script. No physical phones, multiplayer, public deployment or endurance qualification.

## 12. Visual evidence and reproduction
Run npm run dev locally, then node tools/playPivot.mjs. [Review](http://127.0.0.1:5173/) and [continuous canvas recording](http://127.0.0.1:5173/data/pivot.webm) with 16.134 seconds and 256 decoded frames. Silent canvas omits HTML controls. [Selection](http://127.0.0.1:5173/data/pivot-choose.png), [bike eye](http://127.0.0.1:5173/data/pivot-cycle-eye.png), [bike chase](http://127.0.0.1:5173/data/pivot-cycle-chase.png), [motorcycle eye](http://127.0.0.1:5173/data/pivot-moto-eye.png), [motorcycle chase](http://127.0.0.1:5173/data/pivot-moto-chase.png), [touch](http://127.0.0.1:5173/data/pivot-touch.png). See README for test commands.

## 13. Known bugs and technical debt
Initial traffic occlusion prompted AI occupancy checks. Portrait retake after reset and separate touch ride passed visually. Exact initial traffic configuration was not reproduced. Decorative props, close traffic, abrupt fallback, rigid grips during steering, player shadows and simplified contact need review. Lazy selection can stall on first use. Tile latency varies significantly. Existing metadata remains owner controlled.

## 14. Files created, modified, archived and removed
- [Inventory](../CODEBASE_CLEANUP.md) covers experiments, tools/assets and Vite changes. Archived ROADMAP_PRE_PIVOT.md. Updated governance, ROADMAP, README, ARCHITECTURE, PROJECT_STATUS, ASSETS, PERFORMANCE and RELEASE_READINESS. Created this report, inventory and eight design documents linked above.
- src/bicycle.ts became handling.ts. Added vehicles.ts, exterior.ts and garage.ts. Updated main, cockpit, sound, flight, activity/index and style.css.
- Added tools/pivot.mjs, pivotBuild.mjs, pivotTouch.mjs, playPivot.mjs and film.mjs. Shared capture with demo.mjs. No generated assets tracked.

## 15. Git status, checkpoints and working tree
Base tag pivot-base-008e506. Cleanup 8d973e0. Gameplay 0028362. Locate the documentation checkpoint with git log -1 -- docs/reports/PIVOT_PHASE_1_REPORT.md. No changes under public or to owner HTML, previous reports or archived releases. No push.

## 16. Roadmap progress
[Eight phases](../ROADMAP.md). Phase 1 and two-vehicle portion of Phase 2 submitted for review. Phase 3 locked.

## 17. Recommended next steps
Try the same hill on both rides. Brake beside traffic and check camera clearance. Test steering and Gas together on a physical phone in both orientations. Report device, browser, street and preferred view.

## 18. Decisions requiring owner approval
Review cleanup separately from handling and camera feel. Decide whether to accept each, request revisions or authorize the remaining Phase 2 scope. No automatic advancement.
