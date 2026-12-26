# Phase 6.3 | Connected walking and traffic refinement

## 1. Executive summary

Bounded traffic and walking with connected paths on eligible edges.

## 2. Objectives and scope

Connected walking and traffic refinement

## 3. Starting repository state

05f3951 with separate owner HTML changes.

## 4. Implementation details

Contact slows the bicycle once and holds nearby vehicles. Added oriented spacing, entry priority, red clearance and bus dwell. Walkers follow compatible links. Instance coverage dithers at distance. Rebalanced sound.

## 5. Current user-facing capabilities

Explore and search the aerial view, land on a street, ride with keyboard or touch, look around, use the minimap and adjust sound and activity. Bounded traffic and walking with connected paths on eligible edges.

## 6. Missing functionality

Estimated paths, signal cycles and priorities can still conflict. No rigid body avoidance. Endpoint turns and fades can be visible.

## 7. Product alignment

Independent Kigali experience over the original 400 tiles. See the [product gap assessment](PHASE_6_1_REPORT.md). No claim of visual parity.

## 8. Architecture and decisions

Reuse the activity graph and instance batches. Mapped nodes anchor estimates.

## 9. Before and after measurements

|Mode|Frame ms|>50 / >100|Tile ms|Activity CPU ms|Entities|Calls|Triangles|JS heap bytes|
|---|---|---|---|---|---|---|---|---|
|off|16.7/18.4/19.5|0 / 0|60.9/1006.6/1923|0/0/0|0/0/0|95/95/95|474054/474054/474054|15506252|
|normal|16.6/18.4/19.5|0 / 0|61.1/1122.5/1617.1|0.9/1.5/2.1|26/26/26|99/99/99|481894/481894/482222|19323096|

Review capture cold tile p95 reached 1233.7 ms, above budget.

## 10. Methodology and hardware limits

Headless Edge on loopback, 980 by 600. Eight seconds at KG 2 Avenue after readiness plus 2.5 seconds settling, then a separate ride. Triples are nearest-rank p50/p95/p99. Tile includes startup. Heap snapshots exclude total GPU and worker memory. Moving entity counts exclude parked vehicles. Compare with the [6.1 baseline](PHASE_6_1_REPORT.md). No physical hardware validation.

## 11. Passed, failed and unperformed tests

TypeScript, Vite build, four geography checks, KG 2 fixture, desktop and mobile browser controls, traffic, walking, rapid selection, recovery and aerial descent passed. Synthetic pedestrian continuation and junction fixtures passed. KG 2 reached the mapped closure at 999 m. Existing cold startup and frame stalls remain acceptance risks.

## 12. Visual evidence and reproduction

Run npm.cmd run dev on port 5173. Use node tools/validate5.mjs 63, node tools/explore.mjs 63 and node tools/views.mjs review63 on the relevant checkout. Use distinct labels to protect local captures. [Off](http://127.0.0.1:5173/data/phase63-off.png) | [On](http://127.0.0.1:5173/data/phase63-normal.png) | [Ride](http://127.0.0.1:5173/data/phase63.webm) | [Overview](http://127.0.0.1:5173/data/phase63-overview.png). These local artifacts are ignored.

## 13. Bugs, debt and limitations

Estimated paths, signal cycles and priorities can still conflict. No rigid body avoidance. Endpoint turns and fades can be visible. Unresolved performance and simulation issues from Phase 5 carry forward unless explicitly retested.

## 14. Files created, modified or removed

docs/reports/PHASE_6_3_REPORT.md, docs/PROJECT_STATUS.md, src/activity/index.ts, src/activity/models.ts, src/activity/traffic.ts, src/activity/walk.ts, src/sound.ts, tools/junctions.mjs. Owner HTML excluded. Use git show --stat on this report checkpoint for the exact inventory.

## 15. Git checkpoints and working tree

Local checkpoint via git log -1 -- docs/reports/PHASE_6_3_REPORT.md. Separate owner changes to index.html remain unstaged. No push or deployment.

## 16. Roadmap position

Phase 6 authorized at 25 square kilometres. Downtown deferred. Phase 7 locked.

## 17. Recommended next steps

Profile cold loading and competing browsers.

## 18. Owner decisions and approvals

Owner device and visual review required. Publishing and advancing to Phase 7 require explicit approval.
