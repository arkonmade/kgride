# Phase 6.9.1 | Geospatial investigation

## 1. Executive summary

No verified city-scale photographic mesh for the requested sites. The isolated prototype tests one real facade on a mapped shell. Recognition remains unaccepted.

## 2. Objectives and scope

Investigate source alternatives within Phase 6. Keep the live application and stored geography unchanged. No Benchmark B or C development.

## 3. Starting repository state

3a757d5 with only owner index.html modified. Recovery 8c2b82e. Retained historical reports and archives.

## 4. Implementation details

Bound a 1 km square to KG 17, project two calibrated image bands along seven edges of OSM way 715821982, retain the lower shell and couple a study control to the existing camera. Verified source SHA before serving. Independent Python audits sample OSM and Overture.

## 5. Current user-facing capabilities

Ride, steer, adjust eye height, inspect from overview, find nearby KG 17 positions, compare with the original and see dynamic activity. Open the top study control in riding mode. Flight remains citywide and outside landings reset the ride.

## 6. Missing functionality

No reconstructed depth, full photographic block, back or roof, surveyed alignment, multi-view model or authenticated commercial stream.

## 7. Product alignment

The owner rejects manual illustration as the primary reconstruction strategy. [Site observations](../REAL_WORLD_RECONSTRUCTION_OPTIONS.md) show why a texture alone cannot meet the brief.

## 8. Architecture and decisions

[Architecture comparison](../RENDERING_ARCHITECTURE_COMPARISON.md). Retain Three.js. [Evidence and licensing](../GEOSPATIAL_DATA_AUDIT.md) support a controlled capture trial before any renderer selection.

## 9. Before and after measurements

6.9 to photo study. Initial ready 4.98 to 7.03 s. Frame p95 17 to 17 ms, p99 17.3 to 33.2 ms. Extra photo 1.85 MB. [Detailed performance](../PERFORMANCE.md).

## 10. Methodology and hardware limits

Windows local Edge, fixed pose, short runs and emulated phone. Dynamic traffic is unsynchronized. No physical mobile hardware or long run. Cost figures are assumptions.

## 11. Passed, failed and unperformed tests

Passed npm run build with existing large chunk warning, separate experimental TypeScript check, validate5.mjs 691, explore.mjs 69, views.mjs review691, check.mjs, ride.mjs and verify.mjs. 400 tiles and 8338 border samples. KG 2 closure after 998.58 m. Mobile overlay corrected and pause hit tested. Injected photo 503 preserved fallback. Unpinned rwanda.osm.pbf failed EOF. Used pinned central.osm.pbf successfully. No paid API, drone, multi-view or blind recognition test.

## 12. Visual evidence and reproduction

[Local comparison](http://127.0.0.1:5191/experiments/geo691/review.html) and [ride](http://127.0.0.1:5191/?bench&arena=ride). Run npm run dev on 5173. If missing, save the [CC0 original](https://upload.wikimedia.org/wikipedia/commons/7/73/BK_ARENA%28ENTERTAINMENT_HOUSE%29.jpg) to data/bk691.jpg. From repository root run node experiments/geo691/server.mjs in a second terminal. Run check.mjs, ride.mjs and verify.mjs in that directory via node from repository root with the directory prefix. Evidence under data includes before69-street.png from 6.8, geo5173.png, geo5191.png, geo691avenue.png, geo691air.png, geoRide691.webm and mobile691false.png. Prior 6.8 screenshot requires the retained evidence described in VERTICAL_SLICE_ACCEPTANCE.md. Street pose 3426.98, −309.28, yaw −2.59. The original photo is approximate perspective only.

## 13. Bugs, debt and limitations

UV seams, fixed reflections, residual poles, repeated motif, exposed placeholder areas and high texture residency. Search supports KG 17 only. Source transform depends on exact integration anchors. Viewer is local, no production route.

## 14. Files created, modified or removed

- `experiments/geo691/server.mjs`
- `experiments/geo691/lab.ts`
- `experiments/geo691/tsconfig.json`
- `experiments/geo691/audit.py`
- `experiments/geo691/overture.py`
- `experiments/geo691/check.mjs`
- `experiments/geo691/ride.mjs`
- `experiments/geo691/verify.mjs`
- `experiments/geo691/review.html`
- `docs/GEOSPATIAL_DATA_AUDIT.md`
- `docs/RENDERING_ARCHITECTURE_COMPARISON.md`
- `docs/PHOTOGRAMMETRY_FEASIBILITY.md`
- `docs/REAL_WORLD_RECONSTRUCTION_OPTIONS.md`
- `docs/PROJECT_STATUS.md`
- `docs/ROADMAP.md`
- `docs/ARCHITECTURE.md`
- `docs/ASSETS.md`
- `docs/PERFORMANCE.md`
- `docs/RELEASE_READINESS.md`
- `docs/VISUAL_GAP_ASSESSMENT.md`
- `docs/reports/PHASE_6_9_1_REPORT.md`

No tracked removals. Local evidence, JPEG and range caches excluded.

## 15. Git checkpoints and working tree

Baseline 3a757d5, recovery 8c2b82e. Final checkpoint identified by git log -1 -- docs/reports/PHASE_6_9_1_REPORT.md. Owner HTML and both archived SHA256 values preserved. No deployment or push.

## 16. Roadmap position

6.9.1 only. A unaccepted. B, C, public beta preparation and Phase 7 remain locked.

## 17. Recommended next steps

[Trial plan](../PHOTOGRAMMETRY_FEASIBILITY.md). Request original overlapping corridor photos, scale controls and rights. Ask the land authority about obliques and DSM. Hold citywide spend.

## 18. Owner decisions and approvals

Owner review of visual comparison and capture scope. Separate approval required before any account, API key, payment, aerial work, vendor contact, public release, migration or expansion. No credentials needed to inspect the prototype.
