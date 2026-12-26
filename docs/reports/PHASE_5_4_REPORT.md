# Phase 5.4 | Street atmosphere

## 1. Executive summary

Roadside detail and optional sound accompany the ride.

## 2. Objectives and scope

Street atmosphere

## 3. Starting repository state

eaf7f0a with separate owner HTML changes.

## 4. Implementation details

Added off-road parking samples, stop signs and waiting, district densities, small commercial awnings, rider clearance and spatial gain for synthesized engine, moto and crowd layers.

## 5. Current user-facing capabilities

Search, aerial selection, landing, cycling, minimap, free look, audio and pause remain available. Roadside detail and optional sound accompany the ride.

## 6. Missing functionality

Parking and shop treatments are estimates. Stop timetables, speech and field recordings are absent.

## 7. Product alignment

The objective is a readable Kigali street from bicycle height. The activity is illustrative. No benchmark parity or field accuracy is asserted.

## 8. Architecture and decisions

Existing user-initiated Web Audio context and pooled meshes avoid downloaded assets.

## 9. Before and after measurements

|Mode|Frame ms|>50 / >100|Tile ms|Activity CPU ms|Entities|Calls|Triangles|JS heap bytes|
|---|---|---|---|---|---|---|---|---|
|off|16.6/18/18.7|0 / 0|52.8/694.9/1002.5|0/0/0|0/0/0|95/95/95|475694/475694/475694|10015984|
|normal|16.6/17.9/18.4|0 / 0|59.3/720.9/918|0.8/1.3/1.5|26/26/26|97/97/97|479066/479322/479322|24253500|

## 10. Methodology and hardware limits

Fresh headless Edge instances at 980 by 600 on loopback. Eight seconds at the same KG 2 start after readiness and 2.5 seconds of settling. Triples are p50/p95/p99. Tile samples include startup. CPU times cover the activity update. Heap is one main JS sample, excluding GPU and worker totals. The subsequent movie is separate. No physical device testing.

## 11. Passed, failed and unperformed tests

Passed build, four geographical checks, desktop and phone viewport smoke tests, rapid selection and failed destination recovery, on/off, repeated returns and the avenue access fixture. The KG 2 sample saw four parked vehicles. Bus stop verification follows in integration. No human listening test. Cold spawn and switching gates remain unresolved. Physical acceptance unperformed.

## 12. Visual evidence and reproduction

Run npm.cmd run dev on port 5173 and node tools/validate5.mjs 54. Local [off](http://127.0.0.1:5173/data/phase54-off.png), [on](http://127.0.0.1:5173/data/phase54-normal.png) and [silent cycling clip](http://127.0.0.1:5173/data/phase54.webm). Outputs are ignored. Use new labels to preserve captures.

## 13. Bugs, debt and limitations

Parking and shop treatments are estimates. Stop timetables, speech and field recordings are absent. Phase 4.8 cold-start and switching debt persists. Timings are samples, not guarantees.

## 14. Files created, modified or removed

src/activity/index.ts, walk.ts, src/architecture.ts, src/main.ts and src/sound.ts. Updated docs/PROJECT_STATUS.md and this report. No files removed.

## 15. Git checkpoints and working tree

Local checkpoint identified by git log -1 -- docs/reports/PHASE_5_4_REPORT.md. Owner index.html stays unstaged. No push.

## 16. Roadmap position

Phase 5 authorized at 25 square kilometres. Coverage deferred. Phase 6 locked.

## 17. Recommended next steps

Integrate activity settings and endurance validation.

## 18. Owner decisions and approvals

Review visual and device behaviour. Separate approval required for Phase 6, coverage, publication and push.
