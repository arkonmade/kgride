# KGRide 1.0 | Release assessment update 01

## 1. Executive summary

Hold release. Local driving and vehicle milestone verified. KGRide 1.0 RC1 remains unqualified.

## 2. Objectives and approved scope

Continue the master programme through the largest verified milestone. This update supersedes the status in the [earlier assessment](KGRIDE_1_0_RELEASE_CANDIDATE_REPORT.md), which remains unchanged.

## 3. Starting project state

Clean main 688caa0, two vehicles, 400 geographical tiles, initial road diagnostics and guest rooms.

## 4. Implementation completed

[Package A continuation](KGRIDE_1_0_A_CONTINUATION.md) adds hatchback, blocked-start handling, private server notices and expanded tests. No new accounts, purchases or public deployment.

## 5. Current user capabilities

On this installed project run `npm start` once. Open [local](http://127.0.0.1:4182/) or [private Wi-Fi](http://192.168.1.151:4182/). Use the printed address if it changes. Refresh all clients for protocol 2. Change ride → Hatchback, land and accelerate. Reverse from rest with both pedals. Players can use Free Roam, invitations and Find Me.

## 6. Missing or incomplete functionality

A still needs physical validation and remaining contact work. B needs shared competitive lifecycle, pursuit, player-selected legal routes, circuits, time trials and race outcomes. C–H remain pending. No production database, migrations, credentials, backup or recovery claims.

## 7. Product vision alignment

Exploration, social play and movement improve. Persistent competition, retention and support remain release blockers.

## 8. Architecture and technical decisions

Shared simulation, room service and three-vehicle registry. Server validates competitive controls and filters hidden poses. Guest tokens and state are temporary. Plain HTTP/WS, no production identity, no independent security review. Free Roam movement is unsuitable for durable awards.

## 9. Before-and-after metrics

Eight local sockets, 9.46 updates/s per client over 12.049 s. Two local browser participants verified hatchbacks. Configured ceiling 32 rooms × 8 slots gives 256 nominal slots per process, never validated as capacity. No 1K, 10K, 100K or 1M claims. Short car p95 16.8 ms desktop and emulated touch. [Measurements](../PERFORMANCE.md).

## 10. Testing methodology and hardware

Windows i7-1255U, local Node and Edge automation with software rendering permitted. LAN endpoints checked from host. Emulation does not establish phone performance. Repeat from two physical devices, complete a Find Me rematch, reconnect during hiding, test car steering on touch and confirm no hidden player location leaks.

## 11. Passed, failed and unperformed tests

Full validate5 passed on 688caa0 and the road changes at 9b78d19. Final validate5 rcA4 passed at 948e48d, including a 983.57 m six-tile KG 2 ride and the mapped stop, p95 16.8 ms. Build, TypeScript, roadAudit, testLanding, testPassing, handling, testCar, testCarRoom, testRoadRecovery, pivotBuild, pivotTouch, playPivot, testMatch, testWire, meeting --car, benchMatch --car and roomLoad passed. First fixed-duration motorcycle escape failed and the pivot setting was revised. The initial wheel-array type error was fixed. Forward-only pivot at a wall failed for the car. Its timed test now includes reverse. The two-wheel inputs remain unchanged. No physical test, multi-hour endurance, internet security review or production capacity test.

## 12. Visual evidence and reproduction instructions

With npm start on 4182 and npm run dev -- --host 127.0.0.1 on 5173, run node tools/testLanding.mjs, node tools/testCar.mjs and node tools/testCarRoom.mjs. Local evidence includes [landing](http://127.0.0.1:5173/data/rcA2-clear.png), [garage](http://127.0.0.1:5173/data/car-garage-true.png), [driver](http://127.0.0.1:5173/data/car-driver-true.png), [two players](http://127.0.0.1:5173/data/car-peers.png) and [4.263 s canvas recording](http://127.0.0.1:5173/data/hatchback.webm). HTML overlays are absent in video. Local data is excluded from Git and the release build.

## 13. Known bugs and technical debt

Remaining coverage gaps and debt in A report. Public security, scalability, account recovery, commerce, moderation and support are unqualified. Local cost incurred $0. A defensible hosted estimate requires regional measurements, sustained traffic and provider choice. Managed relational storage plus session workers or self-managed equivalents remain options.

## 14. Files created, modified, archived and removed

A report inventories code. Updated README, docs/ROADMAP, PROJECT_STATUS, WORLD_COLLISION, ARCHITECTURE, ASSETS, ROAD_ACCESSIBILITY_AUDIT, PERFORMANCE and RELEASE_READINESS. Added two continuation reports. No files archived or removed, no dependencies added. No owner HTML, public data, historical reports or release archive changes.

## 15. Git status, checkpoints and working tree

9b78d19 and 948e48d local on main. Documentation and extended audit follow. Verify using git status --short and git diff --stat 688caa0 HEAD -- public index.html.

## 16. Roadmap progress

A partial. No owner acceptance inferred. [Remaining work](../PRODUCTION_PROGRAMME.md) unchanged for B through H.

## 17. Recommended next steps

Local reproduction on Windows with Node 26, Python and Edge installed

1. In a fresh checkout run `npm ci`, `npm run build`, `npm start`. Keep it open.
2. Run `npm run dev -- --host 127.0.0.1` in a second terminal. Create data/ if missing. Run `node tools/roadAudit.mjs`, `node tools/testCar.mjs`, `node tools/testCarRoom.mjs`, `node tools/testWire.mjs`, `node tools/validate5.mjs rcCheck` from root.
3. For local rollback stop only this service and launch an isolated checkout of 688caa0 with its matching client and server. Do not rewrite main.

No production package, staging procedure, production variables or rollback-tested migrations exist. Keep port 4182 private. Before staging, implement C–G, provision approved restricted access and TLS, configure secrets and origin validation, rehearse restore and rollback, then qualify the pinned artifact in H. No public release before owner approval.

## 18. Decisions requiring owner approval

No paid services, external accounts, major direction changes, legal commitments or publishing without approval. Local continuation is already authorized. Human playtesting and acceptance remain outstanding.
