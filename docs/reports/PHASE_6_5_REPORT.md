# Phase 6.5 | Rider experience and accessibility

## 1. Executive summary

Riders can find Kigali Heights and BK Arena and adjust motion and graphics while paused.

## 2. Objectives and scope

Rider experience and accessibility

## 3. Starting repository state

66c1116 with separate owner HTML changes.

## 4. Implementation details

Place shortcuts derived from the search index, context-specific riding help, touch labels, menu focus, pause motion toggle, selected link fallback, startup retry and status for activity retries.

## 5. Current user-facing capabilities

Explore and search the aerial view, land on a street, ride with keyboard or touch, look around, use the minimap and adjust sound and activity. Riders can find Kigali Heights and BK Arena and adjust motion and graphics while paused.

## 6. Missing functionality

Screen reader and real multitouch ergonomics require device review. Short screens use scrolling.

## 7. Product alignment

Independent Kigali experience over the original 400 tiles. See the [product gap assessment](PHASE_6_1_REPORT.md). No claim of visual parity.

## 8. Architecture and decisions

Enhance both HTML variants through TypeScript and styles. Keep explicit audio opt-in.

## 9. Before and after measurements

|Mode|Frame ms|>50 / >100|Tile ms|Activity CPU ms|Entities|Calls|Triangles|JS heap bytes|
|---|---|---|---|---|---|---|---|---|
|off|16.7/18.5/19.7|0 / 0|89.2/581.1/1027.7|0/0/0|0/0/0|95/95/95|474054/474054/474054|15620672|
|normal|16.7/18.1/19.8|0 / 0|45.3/606.4/1054.9|1.1/1.8/2.2|26/26/26|99/99/99|482870/483034/483034|23849940|

## 10. Methodology and hardware limits

Headless Edge on loopback, 980 by 600. Eight seconds at KG 2 Avenue after readiness plus 2.5 seconds settling, then a separate ride. Triples are nearest-rank p50/p95/p99. Tile includes startup. Heap snapshots exclude total GPU and worker memory. Moving entity counts exclude parked vehicles. Compare with the [6.1 baseline](PHASE_6_1_REPORT.md). No physical hardware validation.

## 11. Passed, failed and unperformed tests

TypeScript, Vite build, four geography checks, KG 2 fixture, desktop and mobile browser controls, traffic, walking, rapid selection, recovery and aerial descent passed. Checked shortcuts present, Esc resume and pause with Adaptive, link reopening and reduced motion. Reviewed overview and pause captures. Existing cold startup and frame stalls remain acceptance risks.

## 12. Visual evidence and reproduction

Run npm.cmd run dev on port 5173. Use node tools/validate5.mjs 65, node tools/explore.mjs 65 and node tools/views.mjs review65 on the relevant checkout. Use distinct labels to protect local captures. [Off](http://127.0.0.1:5173/data/phase65-off.png) | [On](http://127.0.0.1:5173/data/phase65-normal.png) | [Ride](http://127.0.0.1:5173/data/phase65.webm) | [Overview](http://127.0.0.1:5173/data/phase65-overview.png). These local artifacts are ignored.

## 13. Bugs, debt and limitations

Screen reader and real multitouch ergonomics require device review. Short screens use scrolling. Unresolved performance and simulation issues from Phase 5 carry forward unless explicitly retested.

## 14. Files created, modified or removed

docs/reports/PHASE_6_5_REPORT.md, docs/PROJECT_STATUS.md, src/activity/index.ts, src/flight.ts, src/input.ts, src/main.ts, src/navigation.ts, src/style.css, tools/explore.mjs. Owner HTML excluded. Use git show --stat on this report checkpoint for the exact inventory.

## 15. Git checkpoints and working tree

Local checkpoint via git log -1 -- docs/reports/PHASE_6_5_REPORT.md. Separate owner changes to index.html remain unstaged. No push or deployment.

## 16. Roadmap position

Phase 6 authorized at 25 square kilometres. Downtown deferred. Phase 7 locked.

## 17. Recommended next steps

Verify the static candidate and failure recovery.

## 18. Owner decisions and approvals

Owner device and visual review required. Publishing and advancing to Phase 7 require explicit approval.
