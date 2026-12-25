# KGRide v0.1

## Approved seven-phase roadmap (locked)

1. Phase 1 — Geographical Prototype
2. Phase 2 — Visual Fidelity and Engine Maturation
3. Phase 3 — Landmarks and Immersive Gameplay
4. Phase 4 — Expanded Kigali Coverage
5. Phase 5 — Traffic, Pedestrians and City Activity
6. Phase 6 — Performance and Public Beta
7. Phase 7 — Commercial Launch

Phases 1 through 3 are accepted. Phase 4 is authorized from 457abf3. The first connected expansion is under review. Additional major coverage and Phase 5 require owner approval. Phases 5 through 7 remain pending.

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

The owner accepted the [KG 2 corridor](ACCEPTANCE.md) at 801e0a2 and authorized Phase 3.

## Phase 3 implementation | Accepted at 457abf3

- 3.1 Interactive City Overview. Camera states, road selection and landing checks.
- 3.2 Landmark Engine. Registry, model loader and original embassy detail.
- 3.3 Navigation. Interactive north-up map and place search.
- 3.4 Immersive Cycling. Free-look, cockpit and opt-in audio.
- 3.5 Product Experience. Welcome, pause, graphics, motion, fullscreen and sharing.

The owner approved Phase 4 from 457abf3. The archived pilot remains the regression baseline.

## Phase 4 | Expanded Kigali Coverage

- 4.1 introduced a versioned manifest, metric region lookup, spatial indexes and predictive loading. Keep JSON after the tile pack comparison.
- 4.2 added the configurable Python extraction and compilation pipeline, identifiers and seam tests.
- 4.3 connects the pilot, Kigali Convention Centre, Kigali Heights and approach roads within 156 tiles. The mapped rectangle covers 9.75 square kilometres. No additional neighbourhood batch is approved.

### 4.4 | Subsequent regions prepared, pending owner review

The following order is fixed. Candidate exits are tests of continuity at the current edge. They do not establish a surveyed route to each destination.

| Order | Target | Connection to validate before import |
|---|---|---|
| 1 | Kacyiru and Nyarutarama | Verify north KG 7 Avenue and east KG 9 Avenue against the adjoining extract |
| 2 | Remera, Amahoro Stadium and BK Arena | Keep east KN 5 Road connected and verify both venue footprints |
| 3 | Downtown Kigali and Imbuga City Walk | Trace west KN 3 Road or KN 7 Road, then check cycling permissions |
| 4 | Nyamirambo | Recompute exits after downtown and join through that accepted area |
| 5 | Kanombe and Kigali International Airport surroundings | Recompute east exits from Remera and exclude restricted airport access |

Run py tools/exits.py against the accepted coverage before importing. tools/exits.json contains 12 north, 11 east, 9 west and 16 south crossings from the current KG 2 Avenue component. The graph uses matching endpoints, ignores direction and requires an estimated width of at least four metres inside and six metres at a named edge. It cannot establish access rights or collision-free passage. Require an adjacent tile, a matching road crossing, shared terrain samples, owner approval and a continuous test ride before accepting each addition. No download or runtime configuration for the next batch has been activated.

### 4.5 | Scaling validation completed, owner review pending

All 156 tile centres loaded in the browser. Both continuous KN 5 Road sessions exceeded 30 minutes. See PERFORMANCE.md for measured stalls, memory and loading limitations. Physical device testing is outstanding. No additional region or Phase 5 work is authorized by these results.
