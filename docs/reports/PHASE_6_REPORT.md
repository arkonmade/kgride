# Phase 6 | Integrated performance and public beta review

## 1. Executive summary

Local review candidate completed. Public beta blocked.

## 2. Objectives and scope

Integrated performance and public beta review

## 3. Starting repository state

Phase 5 at a6c93b7 with separate owner HTML changes. Local candidate checkpoint 9fccf6d.

## 4. Implementation details

Reusable architecture and planting details, vehicle and walking changes, asynchronous graph indexing, Adaptive rendering, accessible settings, recovery and private release packaging. See individual reports 6.1 through 6.6.

## 5. Current user-facing capabilities

Explore and search the aerial view, land on a street, ride with keyboard or touch, look around, use the minimap and adjust sound and activity. Local review candidate completed. Public beta blocked.

## 6. Missing functionality

Stalls, cold startup, physical compatibility, visual repetition, possible traffic conflicts, graphics memory and distribution clearances remain unresolved.

## 7. Product alignment

Independent Kigali experience over the original 400 tiles. See the [product gap assessment](PHASE_6_1_REPORT.md). No claim of visual parity.

## 8. Architecture and decisions

Keep existing coverage and simulation limits. Independent procedural assets and voluntary feedback. Use committed HTML for candidate builds.

## 9. Before and after measurements

|Mode|Frame ms|>50 / >100|Tile ms|Activity CPU ms|Entities|Calls|Triangles|JS heap bytes|
|---|---|---|---|---|---|---|---|---|
|off|16.7/17.6/18.2|0 / 0|80/771.9/1338.7|0/0/0|0/0/0|95/95/95|474054/474054/474054|16366132|
|normal|16.6/17.7/18.1|0 / 0|82.9/735.7/1302|0.8/1.1/1.3|26/26/26|99/99/99|481224/482070/482070|19301284|

### Endurance and comparison

Edge loopback development harness at 640 by 400, automated steering and default city activity. Run node tools/corridor.mjs --route=north --profile --phase6 --solo first. Then run north and east in separate terminals with the same flags omitting --solo. Preserve previous JSONL and .memory files under separate names before repeating. Run py tools/report5.py 6 and py tools/contention.py. Median percentiles below summarize complete 30-second windows, not pooled frames.

|Run|Active seconds|km / transitions|Frame p50 / p95 / p99 ms|Frames over 100 ms|Max ms|Summed working set MB|
|---|---|---|---|---|---|---|
|Solo north|421|2.81 / 17|17.25 / 18.05 / 18.65|1|873|943-991|
|North|1801|11.77 / 73|16.7 / 16.8 / 17.25|10|891|847-1098|
|East|1801|12.70 / 65|16.7 / 16.8 / 17.7|10|891|808-1200|

No tile errors. North/east median tile p95 179/234 ms, peak rolling tile p95 448/742 ms. Worst full-window frame p99 24/35.3 ms. East missed both budgets. Activity median CPU p95 1.0/1.1 ms. Peaked at 104/101 calls, 394915/510940 triangles, 178/173 geometries and 42/41 textures. CDP JS heap ten-minute lows 20/19/19 and 19/25/18 MB. Windows working sets sampled every two minutes from browser process IDs can double count shared pages. No sustained rise evident. Dedicated GPU bytes, driver allocations and per-texture residency remain unknown. The endurance harness recorded 749/707 pedestrian connections and zero crossings. Crossing logic has synthetic coverage.

Six north stalls overlapped east stalls. No captured long tasks or browser timer gaps above 145 ms overlapped those recorded frame stalls. A separate shared 21.55 s gap matched the Node heartbeat interruption. Both runs continued until 1801 active seconds excluding this gap. The harness awaits 700 ms to corroborate suspension, so the immediately following 749 ms sample in both traces is confounded and retained. Several coincident spikes predate that check. A solo 873 ms spike shows a second ride is unnecessary. Results are consistent with shared rendering or scheduling interruptions. Root cause remains unresolved. Use OS scheduling and GPU presentation traces on physical hardware.

At 980 by 600 with Normal activity the short stationary p99 changed from 19.3 to 18.1 ms, calls 97 to 99 and tile p95 including startup 623 to 735.7 ms. Variance is high. The separate east switching profile in 6.4 measured cold p95 560 ms, warm p95 147.4 ms and frame p99 83.3 ms. These failures and the prior 907 ms stall remain release blockers.

## 10. Methodology and hardware limits

Headless Edge on loopback, 980 by 600. Eight seconds at KG 2 Avenue after readiness plus 2.5 seconds settling, then a separate ride. Triples are nearest-rank p50/p95/p99. Tile includes startup. Heap snapshots exclude total GPU and worker memory. Moving entity counts exclude parked vehicles. Compare with the [6.1 baseline](PHASE_6_1_REPORT.md). No physical hardware validation.

## 11. Passed, failed and unperformed tests

TypeScript, Vite build, four geography checks, KG 2 fixture, desktop and mobile browser controls, traffic, walking, rapid selection, recovery and aerial descent passed. All six stages passed the functional suite. Edge production preview passed twice. Chrome exploration passed at 6.4. Endurance passed completion and integrity checks with performance misses. Firefox, Safari, physical phones, GPU traces and deployment untested. Existing cold startup and frame stalls remain acceptance risks.

## 12. Visual evidence and reproduction

Run npm.cmd run dev on port 5173. Use node tools/validate5.mjs 66, node tools/explore.mjs 66 and node tools/views.mjs review66 on the relevant checkout. Use distinct labels to protect local captures. [Off](http://127.0.0.1:5173/data/phase66-off.png) | [On](http://127.0.0.1:5173/data/phase66-normal.png) | [Ride](http://127.0.0.1:5173/data/phase66.webm) | [Overview](http://127.0.0.1:5173/data/phase66-overview.png). [Before](http://127.0.0.1:5173/data/review61-spawn.png) | [After](http://127.0.0.1:5173/data/review66-spawn.png). These local artifacts are ignored.

Private data/KGRide-6-rc1.zip reproduced twice, SHA256 509b95cf932b0f192f3f1eed2b1bf03c216c0c431f0b5bb8817655b3effd42b4.

## 13. Bugs, debt and limitations

Stalls, cold startup, physical compatibility, visual repetition, possible traffic conflicts, graphics memory and distribution clearances remain unresolved. Unresolved performance and simulation issues from Phase 5 carry forward unless explicitly retested.

## 14. Files created, modified or removed

docs/AGENTS.md, docs/ARCHITECTURE.md, docs/ASSETS.md, docs/BETA.md, docs/PERFORMANCE.md, docs/PROJECT_STATUS.md, docs/ROADMAP.md, docs/reports/PHASE_6_1_REPORT.md, docs/reports/PHASE_6_2_REPORT.md, docs/reports/PHASE_6_3_REPORT.md, docs/reports/PHASE_6_4_REPORT.md, docs/reports/PHASE_6_5_REPORT.md, docs/reports/PHASE_6_6_REPORT.md, docs/reports/PHASE_6_REPORT.md, src/activity/graph.ts, src/activity/index.ts, src/activity/models.ts, src/activity/traffic.ts, src/activity/walk.ts, src/architecture.ts, src/flight.ts, src/frontage.ts, src/input.ts, src/main.ts, src/markings.ts, src/materials.ts, src/navigation.ts, src/skyline.ts, src/sound.ts, src/style.css, src/vegetation.ts, src/venues.ts, tools/beta.mjs, tools/contention.py, tools/corridor.mjs, tools/explore.mjs, tools/junctions.mjs, tools/release.py, tools/report5.py, tools/start48.mjs, vite.config.ts. No public data changes.

## 15. Git checkpoints and working tree

6.1 audit 515347b, 6.2 rendering 05f3951, 6.3 simulation 67eefd4, 6.4 performance 66c1116, 6.5 experience da5fb99, 6.6 package 9fccf6d. Integrated checkpoint via git log -1 -- docs/reports/PHASE_6_REPORT.md. Separate owner changes to index.html remain unstaged. No push or deployment.

## 16. Roadmap position

Phase 6 authorized at 25 square kilometres. Downtown deferred. Phase 7 locked.

## 17. Recommended next steps

Follow [owner checklist](../BETA.md) before release. Trace shared stalls and repeat hardware validation.

## 18. Owner decisions and approvals

Owner device and visual review required. Publishing and advancing to Phase 7 require explicit approval.
