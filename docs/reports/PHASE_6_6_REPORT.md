# Phase 6.6 | Local beta candidate

## 1. Executive summary

Local candidate for review only. Follow [release checklist](../BETA.md).

## 2. Objectives and scope

Local beta candidate

## 3. Starting repository state

da5fb99 with separate owner HTML changes.

## 4. Implementation details

Fixed missing activity.bin, packaged credits, Three license and content manifest, added reproducible ZIP and production smoke test. Clear old clipboard status and hide shortcuts during descent. Added process and stall comparison probes.

## 5. Current user-facing capabilities

Explore and search the aerial view, land on a street, ride with keyboard or touch, look around, use the minimap and adjust sound and activity. Local candidate for review only. Follow [release checklist](../BETA.md).

## 6. Missing functionality

Startup and switching targets failed. Physical devices, privacy configuration, provenance clearance, security headers and public delivery need validation.

## 7. Product alignment

Independent Kigali experience over the original 400 tiles. See the [product gap assessment](PHASE_6_1_REPORT.md). No claim of visual parity.

## 8. Architecture and decisions

Beta mode reads committed HTML. Static host must preserve packed bytes. No telemetry added.

## 9. Before and after measurements

|Mode|Frame ms|>50 / >100|Tile ms|Activity CPU ms|Entities|Calls|Triangles|JS heap bytes|
|---|---|---|---|---|---|---|---|---|
|off|16.7/17.6/18.2|0 / 0|80/771.9/1338.7|0/0/0|0/0/0|95/95/95|474054/474054/474054|16366132|
|normal|16.6/17.7/18.1|0 / 0|82.9/735.7/1302|0.8/1.1/1.3|26/26/26|99/99/99|481224/482070/482070|19301284|

data/KGRide-6-rc1.zip SHA256 509b95cf932b0f192f3f1eed2b1bf03c216c0c431f0b5bb8817655b3effd42b4. Candidate screenshots in data/beta-welcome.png and data/beta-ride.png.

## 10. Methodology and hardware limits

Headless Edge on loopback, 980 by 600. Eight seconds at KG 2 Avenue after readiness plus 2.5 seconds settling, then a separate ride. Triples are nearest-rank p50/p95/p99. Tile includes startup. Heap snapshots exclude total GPU and worker memory. Moving entity counts exclude parked vehicles. Compare with the [6.1 baseline](PHASE_6_1_REPORT.md). No physical hardware validation.

## 11. Passed, failed and unperformed tests

TypeScript, Vite build, four geography checks, KG 2 fixture, desktop and mobile browser controls, traffic, walking, rapid selection, recovery and aerial descent passed. Two builds produced identical 3227124 byte ZIP files. Both Edge preview runs recovered from an injected activity 503 on request two and passed landing, cycling and pause. Vite warns about the 547 kB Three chunk. Existing cold startup and frame stalls remain acceptance risks.

## 12. Visual evidence and reproduction

Run npm.cmd run dev on port 5173. Use node tools/validate5.mjs 66, node tools/explore.mjs 66 and node tools/views.mjs review66 on the relevant checkout. Use distinct labels to protect local captures. [Off](http://127.0.0.1:5173/data/phase66-off.png) | [On](http://127.0.0.1:5173/data/phase66-normal.png) | [Ride](http://127.0.0.1:5173/data/phase66.webm) | [Overview](http://127.0.0.1:5173/data/phase66-overview.png). These local artifacts are ignored.

## 13. Bugs, debt and limitations

Startup and switching targets failed. Physical devices, privacy configuration, provenance clearance, security headers and public delivery need validation. Unresolved performance and simulation issues from Phase 5 carry forward unless explicitly retested.

## 14. Files created, modified or removed

docs/BETA.md, docs/reports/PHASE_6_6_REPORT.md, tools/beta.mjs, tools/contention.py, tools/release.py, docs/ASSETS.md, docs/PROJECT_STATUS.md, src/flight.ts, src/style.css, tools/corridor.mjs, vite.config.ts. Owner HTML excluded. Use git show --stat on this report checkpoint for the exact inventory.

## 15. Git checkpoints and working tree

Local checkpoint via git log -1 -- docs/reports/PHASE_6_6_REPORT.md. Separate owner changes to index.html remain unstaged. No push or deployment.

## 16. Roadmap position

Phase 6 authorized at 25 square kilometres. Downtown deferred. Phase 7 locked.

## 17. Recommended next steps

Complete integrated endurance and owner review.

## 18. Owner decisions and approvals

Owner device and visual review required. Publishing and advancing to Phase 7 require explicit approval.
