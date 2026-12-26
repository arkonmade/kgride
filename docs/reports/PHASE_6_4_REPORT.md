# Phase 6.4 | Performance and device compatibility

## 1. Executive summary

High remains default. Economy and Adaptive preserve street geometry. Light or Off controls activity independently.

## 2. Objectives and scope

Performance and device compatibility

## 3. Starting repository state

67eefd4 with separate owner HTML changes.

## 4. Implementation details

Yield between 256-edge batches after five ms. Adaptive disables shadows and adjusts pixel ratio between 0.65 and 1.25, capped by device ratio. Slow windows lower resolution after 120 samples. Four healthy windows permit recovery.

## 5. Current user-facing capabilities

Explore and search the aerial view, land on a street, ride with keyboard or touch, look around, use the minimap and adjust sound and activity. High remains default. Economy and Adaptive preserve street geometry. Light or Off controls activity independently.

## 6. Missing functionality

Cold and switching targets failed. Hardware GPU memory and physical devices remain open. Endurance comparison follows in integrated testing.

## 7. Product alignment

Independent Kigali experience over the original 400 tiles. See the [product gap assessment](PHASE_6_1_REPORT.md). No claim of visual parity.

## 8. Architecture and decisions

Keep detail and density explicit. Added isolated and competing ride instrumentation with timed tasks, gaps and stall timestamps.

## 9. Before and after measurements

|Mode|Frame ms|>50 / >100|Tile ms|Activity CPU ms|Entities|Calls|Triangles|JS heap bytes|
|---|---|---|---|---|---|---|---|---|
|off|16.6/18.4/19.2|0 / 0|97.8/1068.4/1886.9|0/0/0|0/0/0|95/95/95|474054/474054/474054|13875368|
|normal|16.7/18.8/20.6|0 / 0|105/931.6/1660.2|1.2/1.9/2.9|26/26/26|99/99/99|480652/481018/481018|20885624|

Run node tools/start48.mjs 64 and node tools/profile46.mjs east64. Three fresh Edge launches gave median interaction 543 ms, first animation callback after indexed draw 960 ms (visibility proxy), land enabled 2458 ms and riding 5069 ms. Cold spawn p95 560 vs 668 ms at audit. Seven cold long tasks peaked at 520 ms. CPU-side shader, buffer and texture calls peaked at 0.7, 4 and 17.4 ms. Async driver time remains unknown.

136 warm tile samples, all reused. Tile p95 147.4 vs 174.5 ms, waiting for frames p95 135.4 ms, worker 3.3, queue 3.9, assembly 7.1, GC 9.47. Retained cache peaked at 82.5 MB. Frame p99 83.3 vs 99.9 ms. No warm long tasks captured. Run variation prevents causal attribution.

Owner matrix covers discrete Windows Edge and Chrome, integrated laptop Firefox, midrange Android Chrome and iPhone Safari. Use a private local build on each device. Record OS, browser, GPU, resolution, battery and thermal state. Clear storage, time three loads through landing, rotate portrait and landscape, play audio, use two fingers to steer and pedal, interrupt network and restore, then ride for 30 minutes across KG 2 and Remera. Repeat with Adaptive and Light. Record median and tail frame intervals, GPU memory and process working set at 0/10/20/30 minutes. Flag any lost controls, unrecovered request, growth, p99 above 33.3 ms desktop or tile p95 above 500 ms. Firefox and Safari unavailable here.

## 10. Methodology and hardware limits

Headless Edge on loopback, 980 by 600. Eight seconds at KG 2 Avenue after readiness plus 2.5 seconds settling, then a separate ride. Triples are nearest-rank p50/p95/p99. Tile includes startup. Heap snapshots exclude total GPU and worker memory. Moving entity counts exclude parked vehicles. Compare with the [6.1 baseline](PHASE_6_1_REPORT.md). No physical hardware validation.

## 11. Passed, failed and unperformed tests

TypeScript, Vite build, four geography checks, KG 2 fixture, desktop and mobile browser controls, traffic, walking, rapid selection, recovery and aerial descent passed. Edge and Chrome explore passed. Physical matrix for owner testing follows. Existing cold startup and frame stalls remain acceptance risks.

## 12. Visual evidence and reproduction

Run npm.cmd run dev on port 5173. Use node tools/validate5.mjs 64, node tools/explore.mjs 64 and node tools/views.mjs review64 on the relevant checkout. Use distinct labels to protect local captures. [Off](http://127.0.0.1:5173/data/phase64-off.png) | [On](http://127.0.0.1:5173/data/phase64-normal.png) | [Ride](http://127.0.0.1:5173/data/phase64.webm) | [Overview](http://127.0.0.1:5173/data/phase64-overview.png). These local artifacts are ignored.

## 13. Bugs, debt and limitations

Cold and switching targets failed. Hardware GPU memory and physical devices remain open. Endurance comparison follows in integrated testing. Unresolved performance and simulation issues from Phase 5 carry forward unless explicitly retested.

## 14. Files created, modified or removed

docs/reports/PHASE_6_4_REPORT.md, docs/PROJECT_STATUS.md, src/activity/graph.ts, src/main.ts, tools/corridor.mjs, tools/explore.mjs, tools/report5.py, tools/start48.mjs. Owner HTML excluded. Use git show --stat on this report checkpoint for the exact inventory.

## 15. Git checkpoints and working tree

Local checkpoint via git log -1 -- docs/reports/PHASE_6_4_REPORT.md. Separate owner changes to index.html remain unstaged. No push or deployment.

## 16. Roadmap position

Phase 6 authorized at 25 square kilometres. Downtown deferred. Phase 7 locked.

## 17. Recommended next steps

Test pause and discovery changes, then run integrated contention tests.

## 18. Owner decisions and approvals

Owner device and visual review required. Publishing and advancing to Phase 7 require explicit approval.
