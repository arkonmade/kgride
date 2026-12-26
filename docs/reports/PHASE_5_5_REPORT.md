# Phase 5.5 | Integrated city activity

## 1. Executive summary

Normal, Light and Off activity work within the existing cycling and aerial flow.

## 2. Objectives and scope

Integrated city activity

## 3. Starting repository state

1fd25e9 with separate owner HTML changes.

## 4. Implementation details

Linked activity to graphics, pause and overview. Added clearance, close vehicle details, nearer walkers, settings and integrated benchmark instrumentation.

## 5. Current user-facing capabilities

Search, aerial selection, landing, cycling, minimap, free look, audio and pause remain available. Normal, Light and Off activity work within the existing cycling and aerial flow.

## 6. Missing functionality

No time-of-day cycle or persistent trips. Unexplained simultaneous frame stalls remain.

## 7. Product alignment

The objective is a readable Kigali street from bicycle height. The activity is illustrative. No benchmark parity or field accuracy is asserted.

## 8. Architecture and decisions

Retain daylight and two shared render batches. Freeze pause and clear overview. Use narrow-screen, economy and slow-frame caps.

## 9. Before and after measurements

|Mode|Frame ms|>50 / >100|Tile ms|Activity CPU ms|Entities|Calls|Triangles|JS heap bytes|
|---|---|---|---|---|---|---|---|---|
|off|16.6/17.8/18.4|0 / 0|73.5/523.3/801.2|0/0/0|0/0/0|95/95/95|475694/475694/475694|10756368|
|normal|16.6/18.3/19.6|0 / 0|56.1/656.9/818.3|0.9/1.4/2|26/26/26|97/97/97|479218/479370/479370|20192656|

See [full measurements](../PERFORMANCE.md) for the matched Remera route and endurance windows. The separate stationary repeat recorded frame p95 of 18.3 ms off and 18.2 ms on. Counts cover moving vehicles plus walkers. Four parked vehicles were additional.

## 10. Methodology and hardware limits

Fresh headless Edge instances at 980 by 600 on loopback. Eight seconds at the same KG 2 start after readiness and 2.5 seconds of settling. Triples are p50/p95/p99. Tile samples include startup. CPU times cover the activity update. Heap is one main JS sample, excluding GPU and worker totals. The subsequent movie is separate. No physical device testing.

## 11. Passed, failed and unperformed tests

Passed build, four geographical checks, desktop and phone viewport smoke tests, rapid selection and failed destination recovery, on/off, repeated returns and the avenue access fixture. Two 1801-second rides completed without tile errors. Verified Light and Off, aerial clearing, stop presence, mapped crossing completion, video playback, reduced motion and production preview. Neither endurance route recorded a crossing. Cold spawn and switching gates remain unresolved. Physical acceptance unperformed.

## 12. Visual evidence and reproduction

Run npm.cmd run dev on port 5173 and node tools/validate5.mjs 55. Local [off](http://127.0.0.1:5173/data/phase55-off.png), [on](http://127.0.0.1:5173/data/phase55-normal.png) and [silent cycling clip](http://127.0.0.1:5173/data/phase55.webm). Outputs are ignored. Use new labels to preserve captures.

## 13. Bugs, debt and limitations

No time-of-day cycle or persistent trips. Unexplained simultaneous frame stalls remain. Phase 4.8 cold-start and switching debt persists. Timings are samples, not guarantees.

## 14. Files created, modified or removed

src/activity/index.ts, models.ts and walk.ts, src/style.css, tools/activity.mjs, corridor.mjs, profile46.mjs, crossing5.mjs, evidence5.mjs, report5.py, review5.html, docs/ARCHITECTURE.md, ASSETS.md, PERFORMANCE.md and ROADMAP.md. Updated docs/PROJECT_STATUS.md and this report. No files removed.

## 15. Git checkpoints and working tree

Local checkpoint identified by git log -1 -- docs/reports/PHASE_5_5_REPORT.md. Owner index.html stays unstaged. No push.

## 16. Roadmap position

Phase 5 authorized at 25 square kilometres. Coverage deferred. Phase 6 locked.

## 17. Recommended next steps

Owner device and immersion review before any new phase.

## 18. Owner decisions and approvals

Review visual and device behaviour. Separate approval required for Phase 6, coverage, publication and push.
