# Phase 5.3 | Pedestrian simulation

## 1. Executive summary

Pedestrians use estimated roadside paths on eligible segments.

## 2. Objectives and scope

Pedestrian simulation

## 3. Starting repository state

1b2929d with separate owner HTML changes.

## 4. Implementation details

Implemented pooled walkers, shared articulated box models, seeded palettes, obstacle and rider checks, walking and waiting, plus traffic-aware crossing attempts at marked endpoints.

## 5. Current user-facing capabilities

Search, aerial selection, landing, cycling, minimap, free look, audio and pause remain available. Pedestrians use estimated roadside paths on eligible segments.

## 6. Missing functionality

Paths reverse at segment ends. Crossing coverage depends on marker proximity and permission filters. No natural crossing observed during the eight-second sample.

## 7. Product alignment

The objective is a readable Kigali street from bicycle height. The activity is illustrative. No benchmark parity or field accuracy is asserted.

## 8. Architecture and decisions

Shared instances and slower distant simulation limit work. Sidewalk positions and movements are estimates.

## 9. Before and after measurements

|Mode|Frame ms|>50 / >100|Tile ms|Activity CPU ms|Entities|Calls|Triangles|JS heap bytes|
|---|---|---|---|---|---|---|---|---|
|off|16.7/17.9/18.5|0 / 0|78/518.2/769.4|0/0/0|0/0/0|95/95/95|475694/475694/475694|10343052|
|normal|16.6/18.1/18.9|0 / 0|70.8/693.1/864.9|0.8/1.3/1.6|26/26/26|97/97/97|477682/477810/477810|21847264|

## 10. Methodology and hardware limits

Fresh headless Edge instances at 980 by 600 on loopback. Eight seconds at the same KG 2 start after readiness and 2.5 seconds of settling. Triples are p50/p95/p99. Tile samples include startup. CPU times cover the activity update. Heap is one main JS sample, excluding GPU and worker totals. The subsequent movie is separate. No physical device testing.

## 11. Passed, failed and unperformed tests

Passed build, four geographical checks, desktop and phone viewport smoke tests, rapid selection and failed destination recovery, on/off, repeated returns and the avenue access fixture. Synthetic crossing completed after traffic cleared. Verified 14 walkers and movement at KG 2. Cold spawn and switching gates remain unresolved. Physical acceptance unperformed.

## 12. Visual evidence and reproduction

Run npm.cmd run dev on port 5173 and node tools/validate5.mjs 53. Local [off](http://127.0.0.1:5173/data/phase53-off.png), [on](http://127.0.0.1:5173/data/phase53-normal.png) and [silent cycling clip](http://127.0.0.1:5173/data/phase53.webm). Outputs are ignored. Use new labels to preserve captures.

## 13. Bugs, debt and limitations

Paths reverse at segment ends. Crossing coverage depends on marker proximity and permission filters. No natural crossing observed during the eight-second sample. Phase 4.8 cold-start and switching debt persists. Timings are samples, not guarantees.

## 14. Files created, modified or removed

src/activity/index.ts, models.ts, walk.ts, tools/activity.mjs, junctions.mjs and validate5.mjs. Updated docs/PROJECT_STATUS.md and this report. No files removed.

## 15. Git checkpoints and working tree

Local checkpoint identified by git log -1 -- docs/reports/PHASE_5_3_REPORT.md. Owner index.html stays unstaged. No push.

## 16. Roadmap position

Phase 5 authorized at 25 square kilometres. Coverage deferred. Phase 6 locked.

## 17. Recommended next steps

Add district and bus stop detail.

## 18. Owner decisions and approvals

Review visual and device behaviour. Separate approval required for Phase 6, coverage, publication and push.
