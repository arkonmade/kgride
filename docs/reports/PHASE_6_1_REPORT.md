# Phase 6.1 | Product audit and baseline

## 1. Executive summary

Baseline captured before modifying the runtime.

## 2. Objectives and scope

Product audit and baseline

## 3. Starting repository state

a6c93b7 with separate owner HTML changes.

## 4. Implementation details

Audited a6c93b7 plus the owner shell. Revisited the [live reference](https://bikenyc.netlify.app/) and its [documented architecture](https://github.com/markldn/bikenyc-offline). The public page exposed a browser fallback to the text reader. The mirror describes packs, workers, aerial and street captures, street trees, curb surveys and aerial roof colors. Use those as comparison criteria. No reference assets or code taken. No application change.

## 5. Current user-facing capabilities

Explore and search the aerial view, land on a street, ride with keyboard or touch, look around, use the minimap and adjust sound and activity. Baseline captured before modifying the runtime.

## 6. Missing functionality

No production activity graph, incomplete loading feedback and no physical validation.

## 7. Product alignment

Independent Kigali experience over the original 400 tiles. See the [product gap assessment](PHASE_6_1_REPORT.md). No claim of visual parity.

## 8. Architecture and decisions

Prioritized by player impact.

1. Critical. Vite copies only world and city. The new build lacks dist/activity.bin. The silent retry loop leaves production streets empty. The preview test does not check activity.
2. High. Cold stall and destination switches interrupt control. Welcome offers search and aerial tools but no discovery shortcuts. Loading and terminal errors do not give a useful recovery path.
3. High. The KG 2 shot shows a rectangular moto and little tyre contact. Traffic recycles on contact. Pedestrians reverse at segment ends. Commercial repetition and flat windows weaken street recognition.
4. Medium. The aerial view locates the stadium and arena but haze, repetitive planting and simple forecourts limit recognition. Preserve footprints and the DEM skyline.
5. Medium. Descent, keyboard riding, free look, reduced motion, search, minimap and touch inputs worked in browser checks. Short labels, crowded pause controls and touch comfort need review. Audio toggle passed, perceived balance is unverified.

## 9. Before and after measurements

|Mode|Frame ms|>50 / >100|Tile ms|Activity CPU ms|Entities|Calls|Triangles|JS heap bytes|
|---|---|---|---|---|---|---|---|---|
|off|16.6/18/19.4|0 / 0|72.6/523/822.2|0/0/0|0/0/0|95/95/95|475694/475694/475694|9643928|
|normal|16.7/18.2/19.3|0 / 0|82.5/623/1149.3|1/1.6/2.3|26/26/26|97/97/97|478422/479546/479594|19108164|

east61 recorded spawn 668 ms p95, warm tile 174.5 ms p95 and switching frame 99.9 ms p99. Ride readiness was 2641 ms. Cold and frame budgets failed.

## 10. Methodology and hardware limits

Headless Edge on loopback, 980 by 600. Eight seconds at KG 2 Avenue after readiness plus 2.5 seconds settling, then a separate ride. Triples are nearest-rank p50/p95/p99. Tile includes startup. Heap snapshots exclude total GPU and worker memory. Moving entity counts exclude parked vehicles. Compare with the [6.1 baseline](PHASE_6_1_REPORT.md). No physical hardware validation.

## 11. Passed, failed and unperformed tests

TypeScript, Vite build, four geography checks, KG 2 fixture, desktop and mobile browser controls, traffic, walking, rapid selection, recovery and aerial descent passed. KG 2 access limit reached at 998.85 m. Production activity failed the file audit. Existing cold startup and frame stalls remain acceptance risks.

## 12. Visual evidence and reproduction

Run npm.cmd run dev on port 5173. Use node tools/validate5.mjs 61, node tools/explore.mjs 61 and node tools/views.mjs review61 on the relevant checkout. Use distinct labels to protect local captures. [Off](http://127.0.0.1:5173/data/phase61-off.png) | [On](http://127.0.0.1:5173/data/phase61-normal.png) | [Ride](http://127.0.0.1:5173/data/phase61.webm) | [Overview](http://127.0.0.1:5173/data/phase61-overview.png). These local artifacts are ignored.

## 13. Bugs, debt and limitations

No production activity graph, incomplete loading feedback and no physical validation. Unresolved performance and simulation issues from Phase 5 carry forward unless explicitly retested.

## 14. Files created, modified or removed

docs/reports/PHASE_6_1_REPORT.md, docs/AGENTS.md, docs/PROJECT_STATUS.md, docs/ROADMAP.md. Owner HTML excluded. Use git show --stat on this report checkpoint for the exact inventory.

## 15. Git checkpoints and working tree

Local checkpoint via git log -1 -- docs/reports/PHASE_6_1_REPORT.md. Separate owner changes to index.html remain unstaged. No push or deployment.

## 16. Roadmap position

Phase 6 authorized at 25 square kilometres. Downtown deferred. Phase 7 locked.

## 17. Recommended next steps

Preserve matched views while improving close street detail. Repair production packaging before candidate validation.

## 18. Owner decisions and approvals

Owner device and visual review required. Publishing and advancing to Phase 7 require explicit approval.
