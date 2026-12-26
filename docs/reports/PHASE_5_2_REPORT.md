# Phase 5.2 | Traffic behaviour

## 1. Executive summary

Local traffic follows the graph across districts.

## 2. Objectives and scope

Traffic behaviour

## 3. Starting repository state

c9e2657 with separate owner HTML changes.

## 4. Implementation details

Enabled eligible roads across the existing map, braking and acceleration, same-way preference, one-way rings, signal stopping, rider and junction yielding. Contact slows the bicycle and recycles the vehicle.

## 5. Current user-facing capabilities

Search, aerial selection, landing, cycling, minimap, free look, audio and pause remain available. Local traffic follows the graph across districts.

## 6. Missing functionality

No lane-level turn relations, live phases or full physics. Deadlocks recycle after seven seconds. Pedestrians pending.

## 7. Product alignment

The objective is a readable Kigali street from bicycle height. The activity is illustrative. No benchmark parity or field accuracy is asserted.

## 8. Architecture and decisions

Local endpoint adjacency with approximate priorities and 12-second phases. Matches signals within two metres.

## 9. Before and after measurements

|Mode|Frame ms|>50 / >100|Tile ms|Activity CPU ms|Entities|Calls|Triangles|JS heap bytes|
|---|---|---|---|---|---|---|---|---|
|off|16.7/18.1/18.7|0 / 0|70.2/491.8/898.8|0/0/0|0/0/0|95/95/95|475694/475694/475694|11489992|
|normal|16.7/18.1/18.6|0 / 0|61.3/640.1/803.5|0.6/1/1.9|12/12/12|97/97/97|476798/476798/476798|21851720|

## 10. Methodology and hardware limits

Fresh headless Edge instances at 980 by 600 on loopback. Eight seconds at the same KG 2 start after readiness and 2.5 seconds of settling. Triples are p50/p95/p99. Tile samples include startup. CPU times cover the activity update. Heap is one main JS sample, excluding GPU and worker totals. The subsequent movie is separate. No physical device testing.

## 11. Passed, failed and unperformed tests

Passed build, four geographical checks, desktop and phone viewport smoke tests, rapid selection and failed destination recovery, on/off, repeated returns and the avenue access fixture. Synthetic signal, spacing, rider overlap and circle tests passed. KG 2 reached 998.88 m. Cold spawn and switching gates remain unresolved. Physical acceptance unperformed.

## 12. Visual evidence and reproduction

Run npm.cmd run dev on port 5173 and node tools/validate5.mjs 52. Local [off](http://127.0.0.1:5173/data/phase52-off.png), [on](http://127.0.0.1:5173/data/phase52-normal.png) and [silent cycling clip](http://127.0.0.1:5173/data/phase52.webm). Outputs are ignored. Use new labels to preserve captures.

## 13. Bugs, debt and limitations

No lane-level turn relations, live phases or full physics. Deadlocks recycle after seven seconds. Pedestrians pending. Phase 4.8 cold-start and switching debt persists. Timings are samples, not guarantees.

## 14. Files created, modified or removed

src/activity/graph.ts, index.ts, traffic.ts, src/main.ts, tools/junctions.mjs and validate5.mjs. Updated docs/PROJECT_STATUS.md and this report. No files removed.

## 15. Git checkpoints and working tree

Local checkpoint identified by git log -1 -- docs/reports/PHASE_5_2_REPORT.md. Owner index.html stays unstaged. No push.

## 16. Roadmap position

Phase 5 authorized at 25 square kilometres. Coverage deferred. Phase 6 locked.

## 17. Recommended next steps

Implement local pedestrians.

## 18. Owner decisions and approvals

Review visual and device behaviour. Separate approval required for Phase 6, coverage, publication and push.
