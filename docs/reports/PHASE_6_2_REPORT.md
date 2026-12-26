# Phase 6.2 | Visual fidelity and Kigali identity

## 1. Executive summary

Revised KG 2 and citywide rendering using reusable procedural details.

## 2. Objectives and scope

Visual fidelity and Kigali identity

## 3. Starting repository state

515347b with separate owner HTML changes.

## 4. Implementation details

Varied facade bay rhythm and trim, gate rails, frontage colors, commercial shades and venue entry bands. Improved crossing clearance, shrubs, leaf palette, haze, hill contrast, daylight, cross-slope alignment, rounded body parts and tyre shadows.

## 5. Current user-facing capabilities

Explore and search the aerial view, land on a street, ride with keyboard or touch, look around, use the minimap and adjust sound and activity. Revised KG 2 and citywide rendering using reusable procedural details.

## 6. Missing functionality

The skyline remains estimated. Contacts use a small mask and slopes, without full wheel suspension. Stylization and facade repetition remain.

## 7. Product alignment

Independent Kigali experience over the original 400 tiles. See the [product gap assessment](PHASE_6_1_REPORT.md). No claim of visual parity.

## 8. Architecture and decisions

Two extra draw calls for curved parts and contact. Retained source footprints and DEM.

## 9. Before and after measurements

|Mode|Frame ms|>50 / >100|Tile ms|Activity CPU ms|Entities|Calls|Triangles|JS heap bytes|
|---|---|---|---|---|---|---|---|---|
|off|16.7/18.1/19.1|0 / 0|93.1/570.4/639.4|0/0/0|0/0/0|95/95/95|474054/474054/474054|12427000|
|normal|16.6/18.7/20.1|0 / 0|78.6/578.9/1095.4|0.9/1.4/2|26/26/26|99/99/99|480546/480862/480862|27335632|

## 10. Methodology and hardware limits

Headless Edge on loopback, 980 by 600. Eight seconds at KG 2 Avenue after readiness plus 2.5 seconds settling, then a separate ride. Triples are nearest-rank p50/p95/p99. Tile includes startup. Heap snapshots exclude total GPU and worker memory. Moving entity counts exclude parked vehicles. Compare with the [6.1 baseline](PHASE_6_1_REPORT.md). No physical hardware validation.

## 11. Passed, failed and unperformed tests

TypeScript, Vite build, four geography checks, KG 2 fixture, desktop and mobile browser controls, traffic, walking, rapid selection, recovery and aerial descent passed. Five return checks stabilized at 92 geometries and 21 textures. Compare review61 and review62 spawn, bend and ridge with the same field of view. Lighting intentionally differs. Existing cold startup and frame stalls remain acceptance risks.

## 12. Visual evidence and reproduction

Run npm.cmd run dev on port 5173. Use node tools/validate5.mjs 62, node tools/explore.mjs 62 and node tools/views.mjs review62 on the relevant checkout. Use distinct labels to protect local captures. [Off](http://127.0.0.1:5173/data/phase62-off.png) | [On](http://127.0.0.1:5173/data/phase62-normal.png) | [Ride](http://127.0.0.1:5173/data/phase62.webm) | [Overview](http://127.0.0.1:5173/data/phase62-overview.png). These local artifacts are ignored.

## 13. Bugs, debt and limitations

The skyline remains estimated. Contacts use a small mask and slopes, without full wheel suspension. Stylization and facade repetition remain. Unresolved performance and simulation issues from Phase 5 carry forward unless explicitly retested.

## 14. Files created, modified or removed

docs/reports/PHASE_6_2_REPORT.md, docs/ASSETS.md, docs/PROJECT_STATUS.md, src/activity/models.ts, src/architecture.ts, src/frontage.ts, src/main.ts, src/markings.ts, src/materials.ts, src/skyline.ts, src/vegetation.ts, src/venues.ts. Owner HTML excluded. Use git show --stat on this report checkpoint for the exact inventory.

## 15. Git checkpoints and working tree

Local checkpoint via git log -1 -- docs/reports/PHASE_6_2_REPORT.md. Separate owner changes to index.html remain unstaged. No push or deployment.

## 16. Roadmap position

Phase 6 authorized at 25 square kilometres. Downtown deferred. Phase 7 locked.

## 17. Recommended next steps

Refine collision and crossing behaviour.

## 18. Owner decisions and approvals

Owner device and visual review required. Publishing and advancing to Phase 7 require explicit approval.
