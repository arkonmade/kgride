# KGRide v0.1

## Approved seven-phase roadmap (locked)

1. Phase 1 — Geographical Prototype
2. Phase 2 — Visual Fidelity and Engine Maturation
3. Phase 3 — Landmarks and Immersive Gameplay
4. Phase 4 — Expanded Kigali Coverage
5. Phase 5 — Traffic, Pedestrians and City Activity
6. Phase 6 — Performance and Public Beta
7. Phase 7 — Commercial Launch

Phase 1 is complete. Phase 2 is implemented with visual acceptance pending. Phase 2.1 — Visual Quality Refinement is the active milestone within Phase 2. Phases 3–7 are pending.

The owner must approve any renaming, reordering, removal or introduction of major phases and advancement to the next major phase. Subphases and technical tasks are allowed within approved phases. Preserve geographical accuracy, performance and existing functionality. Create local Git checkpoints after verified milestones. No GitHub push or deployment without approval. Bike NYC remains the technical and visual benchmark. KGRide remains an independently developed product of Arkon Studio.

## Local milestones
1. Baseline. Existing Vite project installed, built and exercised in desktop and narrow Edge viewports.
2. Compiler. Kimihurura OSM roads and footprints, AWS elevations and Overture POIs compiled into local JSON.
3. First ride. Street camera, touch and keyboard input, hill physics, building collision, HUD, tile loading and two building detail levels implemented.

## Phase 2
A. Terrain-aligned road surfaces, classified shoulders, sidewalk and curb bands, junction masks and crossing paint.
B. Tagged building use, deterministic facades, roof forms and entrance detail.
C. Sun shadows, sky gradient, tree variation, street furniture.
D. Prioritized terrain surface, road and building tiles, transferable worker buffers, explicit GPU disposal.
E. Smoothed steering, grade pitch and lean, cockpit and substep collision probes.
Road refinement. Raised curb edges and triangle-clipped lane and crossing paint in near tiles.
Peripheral OSM roads retained as background tiles within the existing elevation extent.

## Phase 2.1 review

Phase 2 is preserved at local checkpoint 9a33b66. The refinement adds surface shading, brick and roof variation, window hoods, gates, drainage, layered skyline profiles and instanced foliage. Review the matched views in tools/comparison.html and measurements in PERFORMANCE.md. The current status stays pending visual acceptance. No expansion, traffic or new major phase is authorized.

## Remaining work before expanding coverage
- Validate on physical mid-range phones and desktop GPUs. Run longer memory tests and network failure simulations.
- Check field positions, road widths and entrances. Handle multi-way junctions, grade separation, courtyards, compounds, signed streets and locally verified materials.
- Improve distant vegetation transitions and LOD hysteresis. Profile worker startup and cache costs.
- Preserve provenance and validate release-specific notices before distribution. Keep work local until approved.

## Phase 2.2 review

Phase 2.1 checkpoint 4cd87d9 is the comparison baseline. Phase 2.2 Final Visual Acceptance is a proposed refinement within Phase 2, awaiting owner review of the [KG 2 corridor](ACCEPTANCE.md). Phase 3 remains pending explicit approval.
