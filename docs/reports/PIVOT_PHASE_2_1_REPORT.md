# Phase 2.1 | Gameplay recovery and early multiplayer validation

## 1. Executive summary
The original ride was rejected. The new controls passed technical checks. Two real browser sessions shared the same street. Owner acceptance is outstanding.

## 2. Objectives and approved scope
Prioritize steering and braking, then cameras, visual contact points and only then an isolated room experiment. No full multiplayer rollout.

## 3. Starting project state
Clean f312c4b. Original HTML blob a1705f918361f77a9f85d0f63fc28d5659afd517. Reviewed instructions, status, roadmap and prior report. [Owner scores and verbatim feedback](../VEHICLE_HANDLING_RESULTS.md). Mean 4.1/10, including steering and braking 1/10. Phase 1 remains separately pending.

## 4. Implementation completed
Replaced steering and brake integration, added bounded substeps, guided practice, damped chase tracking, reduced cockpit roll and bob, revised wheel and rider articulation. Added local invitation rooms, interpolated peers, labels, online count, map markers and disconnect removal.

## 5. Current user capabilities
Drive either vehicle with keyboard or touch, switch cameras, brake to change rides, follow practice prompts, or meet other guests on KG 2. AI density remains configurable per client.

## 6. Missing or incomplete functionality
No public matchmaking, persistent identity or economy, purchases, advertisements, competitive modes, new vehicles, expansion, native app or release. No physical imagery dependency. Room guests do not collide. Client movement has limited validation.

## 7. Product vision alignment
The two owner complaints were wide turns and lonely rides. The revision targets both directly. Fun and appearance require new owner scores.

## 8. Architecture and technical decisions
[Handling](../VEHICLE_HANDLING_RESULTS.md) operates independently of map or camera. [Rooms](../MULTIPLAYER_PROTOTYPE.md) use one in-memory WebSocket service for membership. Reused exterior renderer, input and navigation. No separate multiplayer physics or second active controller.

## 9. Before and after measurements
At 10 m/s and 60 FPS, bicycle turn radius 8.330 to 5.627 m and motorcycle 10.054 to 6.378 m. Concurrent throttle and brake stops fell from 6.910 to 3.860 m and 7.761 to 3.144 m. [Performance table](../PERFORMANCE.md) includes readiness regressions. Two-client p95 31.5 ms. Eight simulated sockets averaged 9.35 snapshots/s.

## 10. Testing methodology and hardware
Local Windows computer, Node 26, Edge via Playwright Core with SwiftShader allowed. Synthetic 30 and 60 FPS controls and actual browser input. Separate contexts with AI off. No verified GPU backend. Network delay experiment drops application snapshots only.

## 11. Passed, failed and unperformed tests
Passed npm run build with existing Three.js chunk warning, handling comparison, turns, playPivot, pivotTouch, pivotBuild, validate5 recovery21 and explore 69. Seven registry fixtures, 400 tiles, 8338 border samples, 41 cross-boundary road segments, tile recovery and activity checks passed. KG 2 reached its mapped closure after 983.06 m through six tiles at 16.8 ms p95.

Initial pair test failed because a close marker sat behind the local arrow. After adjusting render order and range, pair passed both identities, categories, movement, map change, isolation and departure. Room load and delayed delivery checks passed. Actual phone, eight simultaneous renderers, full practice lap, packet-level loss and prolonged soak remain unverified.

## 12. Visual evidence and reproduction
Run npm run dev on 5173 and npm run rooms on 4182 after building. [Practice](http://127.0.0.1:5173/?practice&activity=off), [bicycle](http://127.0.0.1:5173/data/recovery-cycle-turn.png), [motorcycle](http://127.0.0.1:5173/data/recovery-moto-turn.png), [first person](http://127.0.0.1:5173/data/recovery-moto-eye.png), [continuous U-turns and braking](http://127.0.0.1:5173/data/turns.webm), [both rides and cameras](http://127.0.0.1:5173/data/recoverypivot.webm), [two-client recording](http://127.0.0.1:5173/data/pair.webm). Solo clips are silent canvas captures. Run node tools/turns.mjs, node tools/playPivot.mjs recovery and node tools/pair.mjs. See room guide for screenshots and LAN steps.

## 13. Known bugs and technical debt
Longer portrait startup and variable tile latency. Simplified posture and contact, possible prop clipping and abrupt near-wall fallback. Close markers exaggerate distance. Remote tags may show through obstacles. Prototype lacks authoritative movement and seamless reconnect. Recording sampling limits split-screen fluidity.

## 14. Files created, modified, archived and removed
Added src/practice.ts and meet.ts. Updated handling, input, vehicles, cockpit, garage, exterior, navigation, flight, main and style. Added tools/handling.mjs, turns.mjs, rooms.mjs, pair.mjs, roomLoad.mjs and roomDelay.mjs. Updated package.json and lock. Added this report, VEHICLE_HANDLING_RESULTS and MULTIPLAYER_PROTOTYPE. Updated PROJECT_STATUS, ROADMAP, CODEBASE_CLEANUP, VEHICLE_ARCHITECTURE, CAMERA_SYSTEM, MULTIPLAYER_ARCHITECTURE, GAME_DESIGN, ARCHITECTURE, ASSETS, PERFORMANCE and RELEASE_READINESS. Removed obsolete control equations in place. No source files deleted.

## 15. Git status, checkpoints and working tree
de1ed7c controls, f7e0892 camera and visual work, b363de3 isolated rooms. Find the final verification checkpoint with git log -1 -- docs/reports/PIVOT_PHASE_2_1_REPORT.md. All evidence stays local under ignored data. Owner HTML, geographical inputs, archives and historical reports preserved. No push or deployment.

## 16. Roadmap progress
Phase 2.1 is pending review. The room experiment does not advance Phase 3.

## 17. Recommended next steps
Try the same junction on both rides, including braking while turning. Invite a second guest and compare steering, camera comfort and enjoyment. Repeat on physical phones before further tuning.

## 18. Decisions requiring owner approval
Rate steering/braking against 8, motorcycle handling and both cameras against 7, vehicle and rider appearance against 6 and enjoyment against 7 out of 10. Accept or request changes for this revision and separately decide Phase 1 cleanup. No advancement without explicit approval.
