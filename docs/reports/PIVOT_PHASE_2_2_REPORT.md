# KGRide | Phase 2.2 recovery report

## 1. Executive summary

Two independent browser clients joined, located and followed each other. The revised private LAN URL was also opened from this workstation. Physical Windows-to-phone success remains unverified. Owner review is required.

## 2. Objectives and approved scope

Restore practical discovery for local guests, improve feedback for connection failures and refine the current vehicles and cameras. This is an isolated Phase 2 exception.

## 3. Starting project state

Clean 7b4b25a. Verified owner HTML hash a1705f918361f77a9f85d0f63fc28d5659afd517. Read governance, roadmap, status and prior report. The owner reported “can not find other players” on physical devices. Multiplayer enjoyment was 1/10 and the reported overall mean 5.6/10. [All scores and diagnosis](../MULTIPLAYER_CONNECTIVITY_DIAGNOSIS.md).

## 4. Implementation completed

Reproduced isolated one-person rooms and the loopback listener. Added a private-interface listener option, local public room allocation, guest roster, role of room-wide traffic configuration, named map bearings, target cancellation, failure and reconnect states, and occupancy-aware meeting slots. Improved slow turns and camera framing. Reduced guest geometry complexity.

## 5. Current user capabilities

[Game](http://127.0.0.1:4182/) with Solo, Play Online, Create Private Room and Join Room. Players → Locate shows distance and bearing. Invite provides a code and a LAN link when enabled. Reset and meeting return are server-mediated in a room.

## 6. Missing or incomplete functionality

No physical retest or validation of human meeting times. Guest AI is simulated independently. Navigation provides direction without route planning. No persistent accounts, economy, purchases, advertisements, competitive modes, internet matchmaking, new vehicles, geography or reconstruction. No deployment.

## 7. Product vision alignment

Meeting and following friends addresses the reported isolation. The revised design exposes actual occupancy even when only one guest joins. No enjoyment score has been inferred from test results.

## 8. Architecture and technical decisions

[Network model](../MULTIPLAYER_ARCHITECTURE.md). Server controls room membership, identities, meeting slots, traffic setting and scoped snapshots. Clients simulate movement. Server checks inputs and displacement but cannot guarantee collision fairness. A future competitive server must filter locations before sending snapshots. The same exterior function represents both local and remote rides.

## 9. Before and after measurements

[Performance](../PERFORMANCE.md) and [handling](../VEHICLE_HANDLING_RESULTS.md). Bicycle radius at 2 m/s dropped from 0.872 to 0.793 m. Motorcycle 0–10 m/s changed from 1.767 to 1.833 s. At 10 m/s stop and radius measurements were unchanged. Two actions to locate. Timed join-to-both-guides in the final automated walkthrough took 6.145 seconds. This excludes page load and human coordination.

## 10. Testing methodology and hardware

Windows, Node, headless Edge via Playwright Core with SwiftShader allowed. Browser contexts run on one host. Eight-person room uses two rendered browsers plus six scripted socket clients. Separate load run uses eight scripted sockets. No remote phone or eight-device claim. Server metrics include preview process overhead.

## 11. Passed, failed and unperformed tests

- A–F passed with real WebSockets. Reciprocal names and vehicles, count, spawn, two-action targeting and changed marker positions checked. tools/meeting.mjs verified eight slots using live terrain and collision probes.
- G–I passed. Followed on KG 2, removed the departing guest and cleared tracking. Separate private rooms had independent rosters. Public guest lookup matched by code and name.
- J–L passed. Browser socket interruption and manual rejoin, malformed or expired invite and solo distinction. tools/startup22.mjs simulated an unreachable socket and mismatched response.
- M passed as a mixed-client test. Seven Locate actions were available and a ninth join was refused. No eight-renderer stress test. N passed for LAN URL generation and opening from the same host. Real device reachability is pending.
- Original public test assumed exactly two occupants. An independent connection probe showed other public occupancy. Updated test verifies the intended guest and shared code, then moves load tests into a private room. Replacing a same-fragment navigation with an explicit reload corrected a harness timeout. First recording exposed a label covering the guide, corrected by moving the status controls.
- Solo camera regression twice recorded 0 km/h on the motorcycle after the bicycle turn. One capture showed a bus blocking the rider. Resetting to the same starting stretch before the motorcycle run retained traffic and the acceleration check. Bicycle 28 to 31 km/h and motorcycle 53 to 63 through camera changes, braking passed, playback decoded 428 frames in 17.303 s. The original obstruction scenario remains possible.
- TypeScript, Vite, registry tests, typed controls at 30/60 FPS, 400 tiles, 8338 border samples, lane and pedestrian checks, failed and malformed tile recovery, exploration, mobile-emulated controls and production ride passed. Six-tile KG 2 traversal reached the mapped closure at 983.55 m and 16.9 ms frame p95. Existing chunk warning persists. No physical mobile, access-point isolation, real packet loss, sustained endurance or public security qualification.

## 12. Visual evidence and reproduction

[Pair video](http://127.0.0.1:5173/data/discover.webm), [entry](http://127.0.0.1:5173/data/discover-entry.png), [expired test invitation](http://127.0.0.1:5173/data/discover-invite.png), [roster](http://127.0.0.1:5173/data/discover-moto-roster.png), [guide](http://127.0.0.1:5173/data/discover-guide.png), [following](http://127.0.0.1:5173/data/discover-follow.png), [departure](http://127.0.0.1:5173/data/discover-departure.png), [error](http://127.0.0.1:5173/data/discover-error.png), [touch](http://127.0.0.1:5173/data/discover-mobile.png), [eight occupants](http://127.0.0.1:5173/data/discover-eight.png), [turn drills](http://127.0.0.1:5173/data/refineturns.webm) and [both cameras](http://127.0.0.1:5173/data/refinepivot.webm). The pair clip combines live UI frames from two independent network clients. Capture sampling is slower than rendering. Solo clips omit HTML. All evidence is local and ignored.

Use [Windows instructions](../MULTIPLAYER_DISCOVERY.md) and run node tools/pair.mjs, node tools/discovery.mjs, node tools/meeting.mjs, node tools/roomLoad.mjs, node tools/roomDelay.mjs, node tools/startup22.mjs, node tools/turns.mjs refine and node tools/playPivot.mjs refine. Recreate test invitations each run.

## 13. Known bugs and technical debt

Mobile startup remains variable. Browser key-release timing in the recorded drills produced about 215° bicycle and 199° motorcycle turns. These are overshoots, distinct from the fixed-step threshold tests. Marker positions clamp range. Closely spaced labels are suppressed. Occlusion, close-camera transitions, traffic variability and plaintext LAN access remain limitations. Long network stalls may exceed movement allowances.

## 14. Files created, modified, archived and removed

Created tools/discovery.mjs, meeting.mjs and startup22.mjs. Changed tools/rooms.mjs, pair.mjs, pivot.mjs, playPivot.mjs and handling.mjs. Changed src/main.ts, meet.ts, exterior.ts, style.css, cockpit.ts, garage.ts, handling.ts, input.ts and vehicles.ts. Added this report, MULTIPLAYER_CONNECTIVITY_DIAGNOSIS and MULTIPLAYER_DISCOVERY. Updated PROJECT_STATUS, ROADMAP, MULTIPLAYER_PROTOTYPE, MULTIPLAYER_ARCHITECTURE, CODEBASE_CLEANUP, VEHICLE_HANDLING_RESULTS, CAMERA_SYSTEM, GAME_DESIGN, ARCHITECTURE, PERFORMANCE and RELEASE_READINESS. [Cleanup record](../CODEBASE_CLEANUP.md). No files or historical reports deleted.

## 15. Git status, checkpoints and working tree

9c22302 connectivity, d0137e4 discovery and 9d69663 ride refinements. Locate the verification checkpoint via git log -1 -- docs/reports/PIVOT_PHASE_2_2_REPORT.md. Prior work, private images, release archives, public geography and owner HTML preserved. No push or deployment.

## 16. Roadmap progress

Phase 1 remains a separate owner decision. Phase 2 is unaccepted and Phase 3 locked. No subsequent roadmap work authorized.

## 17. Recommended next steps

Retest on the host and phone using the printed private address. Compare the room code and count, locate in both directions, drive away, follow, return and disconnect. Report elapsed meeting time and any error message.

## 18. Decisions requiring owner approval

Confirm physical connectivity, rate the revised social experience and controls, and decide on acceptance or further revisions. Review cleanup separately. No automatic advancement.
