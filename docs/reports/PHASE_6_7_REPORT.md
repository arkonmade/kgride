# Phase 6.7 | Final product acceptance and release readiness

## 1. Executive summary

Ready for restricted private testing only. See [blocker register and distribution audit](../RELEASE_READINESS.md).

## 2. Objectives and scope

Final product acceptance and release readiness

## 3. Starting repository state

325b223 with separate owner HTML changes.

## 4. Implementation details

Verified RC1 ZIP SHA256 against the historical report and compared unpacked payloads. The owner shell adds metadata, canonical links, referral links, styles, motion controls and different button markup. Ordinary build HTML 9.63 kB, beta 3.48 kB. Added More map, license notices, archive checks and reproducible static and memory tests. Preserved owner HTML hash C5EA26BA593A552EBEDCC1DB20BC39F26A29F94A72B7ACA2FAA6A64504B6EEF1.

RC1 3227124 bytes. Final RC2 3242367 bytes (+15243) reproduced twice, SHA256 a1de42319862f76552a92140d5c70dd2f5be1b0ab5a7d0c46e3c178e28bd33e6. Both use world digest d85bc5d4c332f2c8b8986d6ab756d63246ef6b74c430cc7336d612034423a0d1.

## 5. Current user-facing capabilities

Explore and search the aerial view, land on a street, ride with keyboard or touch, look around, use the minimap and adjust sound and activity. Ready for restricted private testing only. See [blocker register and distribution audit](../RELEASE_READINESS.md).

## 6. Missing functionality

Cold loading, switching and prior endurance stalls failed. Hardware, sound, assistive technology, ownership and distribution review remain open. Initial exclusions include all expansion, multiplayer, accounts, competitive racing, live integrations, native apps and payments.

## 7. Product alignment

Independent Kigali experience over the original 400 tiles. See the [product gap assessment](PHASE_6_1_REPORT.md). No claim of visual parity.

## 8. Architecture and decisions

Rejected slower scheduling experiment. Keep the committed release shell and protect the owner's edits. Preserve the existing lighting and mapped data.

## 9. Before and after measurements

|Mode|Frame ms|>50 / >100|Tile ms|Activity CPU ms|Entities|Calls|Triangles|JS heap bytes|
|---|---|---|---|---|---|---|---|---|
|off|16.6/19/20.7|0 / 0|95.6/672.5/989.9|0/0/0|0/0/0|95/95/95|474054/474054/474054|11224124|
|normal|16.7/18.1/19.2|0 / 0|81.6/676.2/1196.5|1.1/1.6/2|26/26/26|99/99/99|480242/480458/480458|18887712|

### Phase 6.7 acceptance

Isolated East trace in headless Edge using node tools/profile46.mjs with labels east670, east671 and east672 in that order. Same development harness and route. All 136 warm requests reused cached sources per run.

|Run|Cold tile p95 ms|Warm tile p95 ms|Switch frame p50/p95/p99 ms|Maximum ms|
|---|---|---|---|---|
|325b223|945|253.3|16.7/66.5/166.5|216.5|
|Discarded paired distant installs and shadow filtering|1207|291.8|16.7/83.2/166.5|283.1|
|Final code|829|245.9|16.7/66.5/133.3|199.9|

No engine improvement claimed. Reverted the experiment. Final frame wait p95 236 ms, assembly 7 ms, worker 7.9 ms, GC 10 ms. Cold and switching gates fail including relative to the historical 83.3 ms switching result. Preceding quarter-second waits reflect delivery over frames. Collect driver presentation and CPU traces before changing budgets.

Separate static archive run at 980 by 640. First sampled ready check at 3639 ms RC1 and 3854 ms RC2. Maximum cold frame 866 and 883 ms respectively. These single runs include automation waits, with extra compact interactions between RC2 selections. No statistical speedup claim.

Node tools/stalls67.mjs used identical RC2 runtime bytes before final notice packaging. First one, then two fresh Edge instances, 640 by 400. Each pedalled 3.5 s then observed 120 s at street level with activity. Retained every interval. Solo p99/max 16.9/17.4 ms, paired 17/33.5 and 17/17.6 ms. No observed main-thread long tasks, timer gaps over 145 ms or stalls over 100 ms. Four Windows process samples using browser-reported PIDs. Summed working sets 1058/922/923/933 MB solo and 2136/1934/1843/1879 MB paired. Shared GPU counters 265/261/261/253 MB and 532/524/507/507 MB. Dedicated counters zero. Shared pages may be counted twice. Short samples cannot establish long-term stability or discrete GPU residency.

Prior 873 ms isolated stall and synchronized 891 ms stalls remain open. The 21.55 s interruption also affected Node, consistent with a wider pause. No power event trace confirms OS suspension. The previous active-time calculation omitted it and retained a 749 ms recovery frame affected by a 700 ms harness wait. No new long moving endurance run. Neither application nor scheduler nor driver is exonerated.

## 10. Methodology and hardware limits

Headless Edge on loopback, 980 by 600. Eight seconds at KG 2 Avenue after readiness plus 2.5 seconds settling, then a separate ride. Triples are nearest-rank p50/p95/p99. Tile includes startup. Heap snapshots exclude total GPU and worker memory. Moving entity counts exclude parked vehicles. Compare with the [6.1 baseline](PHASE_6_1_REPORT.md). No physical hardware validation.

## 11. Passed, failed and unperformed tests

TypeScript, Vite build, four geography checks, KG 2 fixture, desktop and mobile browser controls, traffic, walking, rapid selection, recovery and aerial descent passed. Edge archive checks covered eight locations, share origin and reopening. Preview recovered from an injected activity 503 twice. Chrome development exploration passed. Physical tests unperformed. The Vite watcher failed on an exclusively locked file and was restarted with evidence and license folders ignored. Existing cold startup and frame stalls remain acceptance risks.

## 12. Visual evidence and reproduction

Run npm.cmd run dev on port 5173. Use node tools/validate5.mjs 67, node tools/explore.mjs 67 and node tools/views.mjs review67 on the relevant checkout. Use distinct labels to protect local captures. [Off](http://127.0.0.1:5173/data/phase67-off.png) | [On](http://127.0.0.1:5173/data/phase67-normal.png) | [Ride](http://127.0.0.1:5173/data/phase67.webm) | [Overview](http://127.0.0.1:5173/data/phase67-overview.png). These local artifacts are ignored.

Use tools/unpack.py and tools/accept.mjs per BETA.md. Compare data/rc1-KEY.png and data/rc2-KEY.png at identical overview positions. data/rc2-open-KEY.png shows More map. KG 2 (kg) has strong street alignment and recurring frontages. Convention Centre (centre) retains its dome and Kigali Heights (heights) its curved footprint. Kacyiru Hospital (kacyiru) and Nyarutarama Medical Center (nyarutarama) are district proxies with repeated roofs and sparse planting. Kigali Golf Club (golf) has limited fairway detail. Amahoro (stadium) was obscured by controls. Compact mode exposes its seating and pitch. BK Arena (arena) has a distinct oval roof and simplified plaza. No definite new floating object identified in these views. They cannot certify all ground contacts.

KG 2 moving check reached the mapped closure after 998.9 m at 16.9 ms frame p95. Repeated visits returned to 92 geometries and 21 textures. Street checks exercised moving traffic, connected walkers, steering, camera and settings. data/phase67.webm is a silent canvas ride. Subjective sound, local recognition and all-location street acceptance remain open.

## 13. Bugs, debt and limitations

Cold loading, switching and prior endurance stalls failed. Hardware, sound, assistive technology, ownership and distribution review remain open. Initial exclusions include all expansion, multiplayer, accounts, competitive racing, live integrations, native apps and payments. Unresolved performance and simulation issues from Phase 5 carry forward unless explicitly retested.

## 14. Files created, modified or removed

.gitattributes, docs/DEVICE_TEST_MATRIX.md, docs/RELEASE_READINESS.md, docs/licenses/Apache-2.0.txt, docs/licenses/CDLA-Permissive-2.0.txt, docs/licenses/NOTICE.txt, docs/licenses/ODbL-1.0.txt, docs/reports/PHASE_6_7_REPORT.md, tools/accept.mjs, tools/stalls67.mjs, tools/unpack.py, docs/ARCHITECTURE.md, docs/ASSETS.md, docs/BETA.md, docs/PERFORMANCE.md, docs/PROJECT_STATUS.md, docs/ROADMAP.md, src/flight.ts, src/style.css, tools/release.py, vite.config.ts. Owner HTML excluded. Use git show --stat on this report checkpoint for the exact inventory.

## 15. Git checkpoints and working tree

Starting checkpoint 325b223. Local checkpoint via git log -1 -- docs/reports/PHASE_6_7_REPORT.md. Separate owner changes to index.html remain unstaged. No push or deployment.

## 16. Roadmap position

Phase 6 authorized at 25 square kilometres. Downtown deferred. Phase 7 locked.

## 17. Recommended next steps

Complete the [physical matrix](../DEVICE_TEST_MATRIX.md), resolve critical gates and request explicit owner approval. Follow [build and rollback](../BETA.md).

## 18. Owner decisions and approvals

Owner device and visual review required. Publishing and advancing to Phase 7 require explicit approval.
