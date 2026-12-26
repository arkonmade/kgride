# Phase 6.8 | Private beta and real-world validation

## 1. Executive summary

Ready for restricted private testing only. Public release remains blocked.

## 2. Objectives and scope

Private beta and real-world validation

## 3. Starting repository state

c41f903 with separate owner HTML changes.

## 4. Implementation details

Added an archive-only local preview, trusted IPv4 peer restrictions, a separate diagnostic build and optional local JSON export. Added a 20-minute journey, feedback sheet, results log, device handoff, rights audit and release gates. The initial 25 square kilometres remain frozen. Excluded additional districts, accounts, payments, multiplayer, racing, live services and native apps.

## 5. Current user-facing capabilities

Explore and search the aerial view, land on a street, ride with keyboard or touch, look around, use the minimap and adjust sound and activity. Ready for restricted private testing only. Public release remains blocked.

## 6. Missing functionality

Physical acceptance, long-term memory, prior stalls, cold and switching budgets and legal clearance remain open. No actual tester feedback or remote deployment.

## 7. Product alignment

Independent Kigali experience over the original 400 tiles. See the [product gap assessment](PHASE_6_1_REPORT.md). No claim of visual parity.

## 8. Architecture and decisions

Keep original RC2 immutable. Beta packaging selects the committed HTML and requires a build marker. The preview pins both ZIP hashes. No directory serving, remote analytics or automatic submission. LAN HTTP requires a trusted private network and peer restrictions. Diagnostic summaries intentionally omit exact coordinates, error text and raw browser identifiers.

## 9. Before and after measurements

|Mode|Frame ms|>50 / >100|Tile ms|Activity CPU ms|Entities|Calls|Triangles|JS heap bytes|
|---|---|---|---|---|---|---|---|---|
|off|16.6/18.5/19.2|0 / 0|86.8/825.9/1419.1|0/0/0|0/0/0|95/95/95|474054/474054/474054|12647148|
|normal|16.7/18.7/19.7|0 / 0|80.5/792.1/1418.8|0.9/1.6/2.4|26/26/26|99/99/99|481540/482070/482070|25637956|

### Automated observations

Windows 11 build 26300, Core i7-1255U, about 16 GiB RAM, Intel Iris Xe reported by Windows. Playwright headless at 980 by 640, renderer hardware acceleration unverified. Cold means a fresh browser context, warm means one same-tab reload after map readiness. OS caches were not flushed. Default High and Normal while cycling. Adaptive selected just before exporting while paused. Settings in the file reflect export time.

|Browser|First map ready ms|Reload ready ms|First riding on reload ms|Frame p50/p95/p99 ms|Max ms|>100 ms|Activity CPU p95 ms|Reload tile p95 ms|
|---|---|---|---|---|---|---|---|---|
|Edge 159.0.4402.78|3326|1619|4412|16.7/16.9/50|266.5|3|1.5|290.6|
|Chrome 159.0.8154.113|3518|1713|4535|16.7/17/66.6|283|3|1.4|307.3|

Both unmodified RC2 and companion launched, landed, accelerated and paused. No observed crash, unhandled error or off-origin request. In separate diagnostic runs each browser exported one injected HTTP 503 tile failure with zero retries remaining after recovery. Each reload export contained 25 loaded tiles, 160 geometries and 41 textures. Thermal state, subjective responsiveness and actual phone behaviour unknown. No hands-on observations inferred.

The reload frame sample covers overview, descent, three seconds of pedalling and pause, including long frames. First readiness is measured from navigation to the first rendered callback with the tile set ready. It differs from individual tile processing. A preliminary run warmed the cache before the first recorded navigation and was discarded for cold comparison. The corrected first trial gave Edge 3440/1654 ms and Chrome 3436/1705 ms. Final results above use pinned archives.

P95 cold tile processing remains over 500 ms in the development capture (838.7 ms). Prior East switching p99 133.3 ms exceeds the 33.3 ms desktop target. No replacement East benchmark or endurance trial this phase. Shared interruptions, frame spikes near 900 ms and sustained GPU memory behaviour need device evidence. Retain 60 FPS capable desktop and 30 FPS mid-range phone goals.

## 10. Methodology and hardware limits

Headless Edge on loopback, 980 by 600. Eight seconds at KG 2 Avenue after readiness plus 2.5 seconds settling, then a separate ride. Triples are nearest-rank p50/p95/p99. Tile includes startup. Heap snapshots exclude total GPU and worker memory. Moving entity counts exclude parked vehicles. Compare with the [6.1 baseline](PHASE_6_1_REPORT.md). No hands-on hardware validation. The table above is the development fixture. Production results use the separate browser protocol.

## 11. Passed, failed and unperformed tests

TypeScript, Vite build, four geography checks, KG 2 fixture, desktop and mobile browser controls, traffic, walking, rapid selection, recovery and aerial descent passed. Windows automated Chrome and Edge passed node tools/private_test.mjs including local downloads, default opt-out, injected retry, archive-only paths and rejection of unsafe bind arguments. Port 4190 was blocked by the browser HTTP stack and replaced with 4191 for automation. Physical LAN peers, dedicated GPU, thermal behaviour, phones, interactive Firefox and Safari remain untested. Existing cold startup and frame stalls remain acceptance risks.

## 12. Visual evidence and reproduction

Run npm.cmd run dev on port 5173. Use node tools/validate5.mjs 68, node tools/explore.mjs 68 and node tools/views.mjs review68 on the relevant checkout. Use distinct labels to protect local captures. [Off](http://127.0.0.1:5173/data/phase68-off.png) | [On](http://127.0.0.1:5173/data/phase68-normal.png) | [Ride](http://127.0.0.1:5173/data/phase68.webm) | [Overview](http://127.0.0.1:5173/data/phase68-overview.png). These local artifacts are ignored. See [setup](../BETA.md) and [actual archive results](../PRIVATE_BETA_RESULTS.md) for the production protocol. Inspect data/68-msedge.png for the diagnostic button. Development captures use owner HTML. Production uses committed HTML.

## 13. Bugs, debt and limitations

Physical acceptance, long-term memory, prior stalls, cold and switching budgets and legal clearance remain open. No actual tester feedback or remote deployment. Unresolved performance and simulation issues from Phase 5 carry forward unless explicitly retested.

## 14. Files created, modified or removed

docs/PRIVATE_BETA_FEEDBACK.md, docs/PRIVATE_BETA_GUIDE.md, docs/PRIVATE_BETA_RESULTS.md, docs/reports/PHASE_6_8_REPORT.md, tools/private_preview.py, tools/private_test.mjs, docs/ASSETS.md, docs/BETA.md, docs/DEVICE_TEST_MATRIX.md, docs/PERFORMANCE.md, docs/PROJECT_STATUS.md, docs/RELEASE_READINESS.md, docs/ROADMAP.md, src/activity/index.ts, src/diagnostics.ts, src/main.ts, tools/release.py, vite.config.ts. Owner HTML excluded. Use git show --stat on this report checkpoint for the exact inventory.

## 15. Git checkpoints and working tree

Started from c41f903. Local checkpoint via git log -1 -- docs/reports/PHASE_6_8_REPORT.md. Separate owner changes to index.html remain unstaged. No push or deployment.

## 16. Roadmap position

Phase 6 authorized at 25 square kilometres. Downtown deferred. Phase 7 locked.

## 17. Recommended next steps

Start with the owner Windows and mid-range Android sessions. Complete the [physical matrix](../DEVICE_TEST_MATRIX.md), review [asset requirements](../ASSETS.md) and decide on further internal trials. No public or remote access without clearance and explicit authorization.

## 18. Owner decisions and approvals

Owner device and visual review required. Publishing and advancing to Phase 7 require explicit approval.
