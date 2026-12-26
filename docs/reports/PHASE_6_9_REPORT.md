# Phase 6.9 | Visual fidelity recovery and real-world reconstruction

## 1. Executive summary

Benchmark A is playable for local review. Street quality remains below the requested standard in several visible areas. Public beta preparation stays suspended.

## 2. Objectives and scope

Reconstruct only KG 17, BK Arena and Amahoro within the existing 400 tiles and 25 square kilometres. Preserve gameplay, geographical inputs and private testing.

## 3. Starting repository state

Phase 6.8 at c57e8a9. Owner HTML edits kept unstaged. Recovery checkpoint 3828b1d opened the report before reconstruction. Owner supplied 15 local reference files during review.

## 4. Implementation details

Implemented distinct mapped-ring venue shells, estimated decorative screens, portal glazing, roof and canopy layers, names, frontage bays, crossing paint, black and white kerbs, railings, planting, seats, utility spans and lamp posts. Added cockpit controls visually, dynamic GLB loading, vehicle instancing and three skinned walkers with idle and gait motion.

## 5. Current user-facing capabilities

Search, aerial inspection, landing, navigation, keyboard and touch riding, pause, generated audio, traffic controls, share links and existing diagnostics retained. Local review adds a comparison slider, reference picker, playable poses, video and orbit viewer.

## 6. Missing functionality

Missing surveyed public realm, complete commercial elevations, exact island geometry, realistic hands and facial details, animated wheels, natural foot placement and passenger motion. Outside A the existing lower detail models remain.

## 7. Product alignment

The owner rated aerial/loading 9, UI/mobile 8, landmarks 3, cycling 2 and street/identity/traffic/pedestrians 1 out of ten. Overall 4.3 and core street 1.5. [Root causes and references](../VISUAL_GAP_ASSESSMENT.md) separate the data, interpretation, asset and rendering failures.

## 8. Architecture and decisions

Keep Three.js, worker batches and geographic anchors. Layer authored detail and reusable models on top. [Asset workflow](../ASSET_PIPELINE.md) and [registry](../ASSETS.md) document original assets and reference-only use. [Benchmark notes](../RECONSTRUCTION_BENCHMARKS.md) separate verified map features from inferred architecture and landscaping.

## 9. Before and after measurements

Street frame p50/p95/p99 in ms moved from 16.7/16.8/16.9 to 16.7/16.8/17.0. Calls rose from 65 to 82 and triangles from 138103 to 256197. Readiness regressed from 3729.7 to 4194 ms. Tile p95 rose from 849 to 1008 ms. [Full comparison](../PERFORMANCE.md).

## 10. Methodology and hardware limits

Local Windows headless Edge at 1280 x 768. Same poses, lens and daylight. Live traffic varies. One short sample per view. SwiftShader permitted. Hardware GPU time, phone heat and sustained memory unmeasured.

## 11. Passed, failed and unperformed tests

Passed npm run build (Three chunk size warning), tools/validate5.mjs 69 including geography, traffic, mobile emulation, recovery and KG 2 restriction after 999 m across six tiles, explore.mjs 69, views.mjs review69, arena.mjs after69, ride69.mjs, studio and GLB 503 retry, review slider, local image selection, playback and production landing with keyboard motion. Failed the 500 ms cold tile objective and internal realism review. Physical devices, extended GPU stability and external testers unperformed.

## 12. Visual evidence and reproduction

[Reproduction and acceptance](../VERTICAL_SLICE_ACCEPTANCE.md). Local data contains before69 and after69 captures, studio images, mobile69.json and a silent continuous ride69.webm. Playback 76.93 s over 523.68 m using scripted bicycle inputs, zero tile errors. The 2022 camera match is approximate. The street captures include HUD pairs, aerial only compact UI.

## 13. Bugs, debt and limitations

Fixed a worker exception and repeated retries, reversed lettering, obstructed sightlines and disconnected vehicle pillars during iteration. Initial model failure test intercepted the Vite URL wrapper too. Narrowed injection to binary requests. Remaining jagged junctions, occlusion, tiling, lighting, sparse frontages, LOD pop, visible joints and stylized cars prevent a realism claim. Prior cold, switching and GPU findings remain open.

## 14. Files created, modified or removed

- `.gitignore`
- `src/activity/index.ts`
- `src/activity/models.ts`
- `src/architecture.ts`
- `src/cockpit.ts`
- `src/environment.ts`
- `src/frontage.ts`
- `src/main.ts`
- `src/markings.ts`
- `src/materials.ts`
- `src/roads.ts`
- `src/staticMesh.ts`
- `src/tiles.worker.ts`
- `src/venues.ts`
- `tools/release.py`
- `vite.config.ts`
- `src/activity/fleet.ts`
- `src/activity/precinct.glb`
- `src/arenaDistrict.ts`
- `tools/arena.mjs`
- `tools/buildFleet.mjs`
- `tools/review69.html`
- `tools/ride69.mjs`
- `tools/studio69.html`
- `tools/studio69.js`
- `tools/test69.mjs`
- `tools/checkReview69.mjs`
- `docs/PROJECT_STATUS.md`
- `docs/ROADMAP.md`
- `docs/ARCHITECTURE.md`
- `docs/ASSETS.md`
- `docs/PERFORMANCE.md`
- `docs/RELEASE_READINESS.md`
- `docs/PRIVATE_BETA_RESULTS.md`
- `docs/VISUAL_GAP_ASSESSMENT.md`
- `docs/VISUAL_QUALITY_STANDARD.md`
- `docs/ASSET_PIPELINE.md`
- `docs/RECONSTRUCTION_BENCHMARKS.md`
- `docs/VERTICAL_SLICE_ACCEPTANCE.md`
- `docs/reports/PHASE_6_9_REPORT.md`

No tracked deletions. Generated evidence and owner files excluded.

## 15. Git checkpoints and working tree

c57e8a9 baseline, 3828b1d recovery. Locate the final local checkpoint with git log -1 -- docs/reports/PHASE_6_9_REPORT.md. Owner index.html SHA256 begins C5EA26BA. RC2 A1DE4231 and review 94125DB9 unchanged. No push or deployment.

## 16. Roadmap position

Corrective subphase 6.9 of Performance and Public Beta. Seven phases unchanged. Commercial launch locked.

## 17. Recommended next steps

Obtain current photographs and survey dimensions. Rework the near actors, junction edges, terrain transitions and opposite frontage before scaling. The [cost scenario](../RECONSTRUCTION_BENCHMARKS.md) requires manual modelling, shared kits and measured streaming trials.

## 18. Owner decisions and approvals

Owner to evaluate six independent targets under the [quality standard](../VISUAL_QUALITY_STANDARD.md), request changes or accept A, and separately authorize further benchmarks and scale. No authorization assumed.
