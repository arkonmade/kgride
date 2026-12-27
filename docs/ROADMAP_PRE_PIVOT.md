# KGRide v0.1

## Approved seven-phase roadmap (locked)

1. Phase 1 — Geographical Prototype
2. Phase 2 — Visual Fidelity and Engine Maturation
3. Phase 3 — Landmarks and Immersive Gameplay
4. Phase 4 — Expanded Kigali Coverage
5. Phase 5 — Traffic, Pedestrians and City Activity
6. Phase 6 — Performance and Public Beta
7. Phase 7 — Commercial Launch

Phases 1 through 3 are accepted. Phase 4 is conditionally accepted at 25 square kilometres. Cold startup and switching stalls remain open. Downtown and expansion are deferred. Phase 5 is conditionally accepted at a6c93b7 with unresolved visual, simulation and performance debt. Phase 6 is authorized. Phase 7 requires separate approval.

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

### 4.5 | Scaling validation accepted at 44e1f60

All 156 tile centres loaded in the browser. Both continuous KN 5 Road sessions exceeded 30 minutes. See PERFORMANCE.md for measured stalls, memory and loading limitations. Physical device testing is outstanding. Subsequent approval covers Phase 4.6 only.

### 4.6 | Connected Central Kigali Expansion

A. Profile and stabilize frame and tile processing before growing the pilot. The baseline and candidate measurements are in PERFORMANCE.md.

B. Kacyiru and Nyarutarama extend the connected envelope to 340 tiles. The approximate architectural zones are independent of administrative boundaries. Keep KG 2 Avenue at the original coordinates. Respect the mapped closure beyond its benchmark corridor.

C. Validate a connected Remera extension after the northern tests. D. Consider downtown only if the preceding measurements permit. The remaining regions are outside this approval.

### 4.6C | Remera baseline accepted for optimization

The 400-tile, 25 square kilometre build includes KG 11 Avenue, Amahoro National Stadium and BK Arena. Downtown remains paused pending consistent processing latency below 500 ms. Phase 5 remains locked.

### 4.7 | World Engine Optimization and Scaling

Local checkpoint 4befcf8 preserves Remera on top of 4f9ea95. The optimization keeps 400 connected tiles and the KG 2 Avenue benchmark. Three warm passes met the 500 ms processing budget. All three isolated cold starts missed it. Downtown remains paused. Resolve first-load scheduling and frame stalls before reconsidering coverage. Phase 5 remains locked.

### 4.8 | Runtime Stabilization and Product Readiness Review

The 25 square kilometre build remains the review candidate. Warm tile latency passed. Spawn and switching frame gates remain open. Downtown stays paused. Request owner review of closing Phase 4 at existing coverage with documented performance exceptions. Neither closure nor Phase 5 is authorized. See [current status](PROJECT_STATUS.md) and the [review](reports/PHASE_4_8_REPORT.md).

## Phase 5 | City activity

Phase 4 is conditionally accepted. Phase 5.1 KG 2 traffic foundation verified. Downtown is deferred. Phase 6 locked.

### Phase 5.2 through 5.5

Motor behaviour, pooled pedestrians, roadside atmosphere and activity integration implemented for owner review. The paired endurance checks finished without tile failures. See [evidence and limitations](reports/PHASE_5_REPORT.md). Physical acceptance remains open. Phase 6 requires separate authorization. Retain the deferred expansion and Phase 4.8 performance debt.

## Phase 6 owner review

Subphases 6.1 through 6.6 have local checkpoints. Review the [integrated report](reports/PHASE_6_REPORT.md) and [candidate checklist](BETA.md). Public release remains on hold. No approval for Phase 7 or further expansion.

## Phase 6.7

Initial scope frozen at 400 tiles. Phase 6.7 private review only. Downtown and all new regions deferred. Phase 7 locked.

## Phase 6.8 | Private validation

Internal validation only within the existing 25 square kilometres. Physical participation, release gates and distribution clearance remain pending. No public launch or Phase 7 authorization.

## Phase 6.9 | Corrective visual review

The owner rejected the Phase 6.8 street experience. Public beta preparation is suspended. [Benchmark A](VERTICAL_SLICE_ACCEPTANCE.md) is playable and unaccepted. B, C and scaling await owner approval. Phase 7 remains locked.

## Phase 6.9.1 | Geospatial investigation

Phase 6.9.1 investigated data availability in isolation. No permanent migration, further manual reconstruction, B, C, coverage expansion or beta preparation authorized. The seven major phases are unchanged.

## Phase 6.9.2 | Photographic pipeline

Corrective feasibility trial within Phase 6. No change to the seven stages. Photo capture, survey contact, purchase and rollout await owner decisions. Benchmarks B/C, public beta preparation and Phase 7 remain locked.

## Phase 6.9.3 | Kigali pilot

6.9.3 remains within Phase 6. External multi-view proof only. Wait for actual Kigali photos or approved data access. No Benchmark B or C, new areas, public beta preparation or Phase 7.

## Phase 6.9.4 | [Intake report](reports/PHASE_6_9_4_REPORT.md)

Phase 6 remains active pending authorized KG 17 photographs. Benchmark A is open. B, C, public beta and Phase 7 remain locked.
