# Phase 5.1 | Traffic foundation on KG 2 Avenue

## 1. Executive summary

Vehicles run on KG 2 way 392346899.

## 2. Objectives and scope

Traffic foundation on KG 2 Avenue

## 3. Starting repository state

33d9b26 with separate owner HTML changes.

## 4. Implementation details

Matched rendered roads to pinned OSM ways and generated a 125631-byte gzip graph. Added right-offset travel, seeded route choices, instance pools, level of detail, density reduction, pause control and obstacle samples.

## 5. Current user-facing capabilities

Search, aerial selection, landing, cycling, minimap, free look, audio and pause remain available. Vehicles run on KG 2 way 392346899.

## 6. Missing functionality

Pilot only. Constant speed and conservative clearance can block approaching traffic. No walkers yet.

## 7. Product alignment

The objective is a readable Kigali street from bicycle height. The activity is illustrative. No benchmark parity or field accuracy is asserted.

## 8. Architecture and decisions

Lazy graph load and 100 m spatial cells with a bounded 12-vehicle pool.

## 9. Before and after measurements

|Mode|Frame ms|>50 / >100|Tile ms|Activity CPU ms|Entities|Calls|Triangles|JS heap bytes|
|---|---|---|---|---|---|---|---|---|
|off|16.7/18.4/20|0 / 0|75.8/651.2/951.8|0/0/0|0/0/0|95/95/95|475694/475694/475694|16073244|
|normal|16.6/18.3/18.9|0 / 0|88.7/618.5/969.9|0.6/1/1.3|12/12/12|97/97/97|478190/478190/478190|24394392|

Fresh pre-activity east50 trace recorded 668 ms spawn p95, 176.8 ms warm p95 and 116.4 ms switching frame p99.

## 10. Methodology and hardware limits

Fresh headless Edge instances at 980 by 600 on loopback. Eight seconds at the same KG 2 start after readiness and 2.5 seconds of settling. Triples are p50/p95/p99. Tile samples include startup. CPU times cover the activity update. Heap is one main JS sample, excluding GPU and worker totals. The subsequent movie is separate. No physical device testing.

## 11. Passed, failed and unperformed tests

Passed build, four geographical checks, desktop and phone viewport smoke tests, rapid selection and failed destination recovery, on/off, repeated returns and the avenue access fixture. Observed 2250 motion updates and 20 segment changes. Pedestrian tests await 5.3. Cold spawn and switching gates remain unresolved. Physical acceptance unperformed.

## 12. Visual evidence and reproduction

Run npm.cmd run dev on port 5173 and node tools/validate5.mjs 51. Local [off](http://127.0.0.1:5173/data/phase51-off.png), [on](http://127.0.0.1:5173/data/phase51-normal.png) and [silent cycling clip](http://127.0.0.1:5173/data/phase51.webm). Outputs are ignored. Use new labels to preserve captures.

## 13. Bugs, debt and limitations

Pilot only. Constant speed and conservative clearance can block approaching traffic. No walkers yet. Phase 4.8 cold-start and switching debt persists. Timings are samples, not guarantees.

## 14. Files created, modified or removed

New tools/activity.py, activity.mjs, validate5.mjs, public/activity.bin, src/activity/graph.ts, models.ts and index.ts. Modified src/main.ts and governance, architecture, performance and asset docs. Updated docs/PROJECT_STATUS.md and this report. No files removed.

## 15. Git checkpoints and working tree

Local checkpoint identified by git log -1 -- docs/reports/PHASE_5_1_REPORT.md. Owner index.html stays unstaged. No push.

## 16. Roadmap position

Phase 5 authorized at 25 square kilometres. Coverage deferred. Phase 6 locked.

## 17. Recommended next steps

Extend routing with braking and junction priorities.

## 18. Owner decisions and approvals

Review visual and device behaviour. Separate approval required for Phase 6, coverage, publication and push.
