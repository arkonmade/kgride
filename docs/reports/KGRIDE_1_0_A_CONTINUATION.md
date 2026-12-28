# KGRide 1.0 | Package A continuation

## 1. Executive summary

Playable hatchback and access improvements locally verified. Package A is still partial. No RC designation.

## 2. Objectives and approved scope

Resume the authorized production programme in dependency order, beginning with accessibility, handling, recovery, passing, car support and the interrupted regression suite.

## 3. Starting project state

Clean main 688caa0, bicycle, motorcycle, Free Roam, Find Me, initial survey and solo rollback. Owner HTML and geography preserved.

## 4. Implementation completed

Classified survey overlaps and introduced bounded lateral selection, aerial clearance checks, safe-pose checks, private competitive stop messages and faster low-speed motorcycle turns. Built an original hatchback with driver, steering, rolling wheels, dashboard, two views and powered audio. Integrated garage, touch, private rooms and Find Me.

## 5. Current user capabilities

Select Hatchback before landing. Hold both pedals from rest for slow reverse. Use C for chase view. In Find Me all players must ready the same vehicle. A blocked start now gives a reason when a selected road is obstructed.

## 6. Missing or incomplete functionality

97 in-bounds wider-road static survey positions lack a lateral start, 225 narrower ones lack alternatives and 2,506 restricted points remain protected. Review before removing any real obstacle. No verified competitive rollback system, complete car-specific AI hitbox or physical acceptance. Later packages pending.

## 7. Product vision alignment

Improves practical exploration, driving choices and social play without expanding geography.

## 8. Architecture and technical decisions

Shared landing.ts geometry checks and handling.ts movement are used by runtime and tests. All three vehicles use the same server simulation and snapshot format. Protocol 2 requires a coordinated refresh. See [collision policy](../WORLD_COLLISION.md).

## 9. Before-and-after metrics

196,424 samples, 2,963 distinct affected positions including five overlaps. After excluding the 20 m boundary margin, 110 of 207 wider-road physical conflicts have clear static alternatives. KG 609 Street landed and accelerated past 5 km/h. Motorcycle wall escape at 60 Hz improved from 717 to 417 ms. Solo rollback moved 2.622 m. Car 0 to 10 m/s took 2.383 s at 60 Hz. [Measurements](../PERFORMANCE.md).

## 10. Testing methodology and hardware

Windows i7-1255U, Edge automation with software WebGL permitted. Synthetic wall, parked car and passing bus paths at 30/60 Hz complement browser and network tests. Touch used 390 by 844 emulation.

## 11. Passed, failed and unperformed tests

Full validate5 passed on 688caa0 and the road changes at 9b78d19. Final validate5 rcA4 passed at 948e48d, including a 983.57 m six-tile KG 2 ride and the mapped stop, p95 16.8 ms. Build, TypeScript, roadAudit, testLanding, testPassing, handling, testCar, testCarRoom, testRoadRecovery, pivotBuild, pivotTouch, playPivot, testMatch, testWire, meeting --car, benchMatch --car and roomLoad passed. First fixed-duration motorcycle escape failed and the pivot setting was revised. The initial wheel-array type error was fixed. Forward-only pivot at a wall failed for the car. Its timed test now includes reverse. The two-wheel inputs remain unchanged. No physical test, multi-hour endurance, internet security review or production capacity test.

## 12. Visual evidence and reproduction instructions

With npm start on 4182 and npm run dev -- --host 127.0.0.1 on 5173, run node tools/testLanding.mjs, node tools/testCar.mjs and node tools/testCarRoom.mjs. Local evidence includes [landing](http://127.0.0.1:5173/data/rcA2-clear.png), [garage](http://127.0.0.1:5173/data/car-garage-true.png), [driver](http://127.0.0.1:5173/data/car-driver-true.png), [two players](http://127.0.0.1:5173/data/car-peers.png) and [4.263 s canvas recording](http://127.0.0.1:5173/data/hatchback.webm). HTML overlays are absent in video. Local data is excluded from Git and the release build.

## 13. Known bugs and technical debt

Collision samples cannot prove lane connectivity. Mapped structures, generated objects, access and AI are distinct layers. Car handling is arcade-style, with sampled perimeter, no suspension, no full AI contact shape and no dedicated reverse gear. Reverse wheel direction and speed display can differ for remote poses. Switching vehicles in a tight spot may require Reset. Large Three.js chunk warning remains.

## 14. Files created, modified, archived and removed

Added src/landing.ts, src/dashboard.ts, tools/testLanding.mjs, testPassing.mjs, testCar.mjs, testCarRoom.mjs and this report. Modified src/flight.ts, exterior.ts, garage.ts, handling.ts, main.ts, matchUI.ts, meet.ts, protocol.ts, roadFeedback.ts, vehicles.ts and tools/arena.mjs, match.mjs, handling.mjs, roadAudit.mjs, testMatch.mjs, testWire.mjs, meeting.mjs, benchMatch.mjs. No files, assets or dependencies removed. See consolidated assessment for documentation changes.

## 15. Git status, checkpoints and working tree

9b78d19 road clearance and 948e48d hatchback, followed by the evidence checkpoint. No push or deployment. git diff --stat 688caa0 HEAD -- public index.html should remain empty.

## 16. Roadmap progress

A remains partial. Roadmap sequence unchanged. B through H pending.

## 17. Recommended next steps

Review [unresolved survey sites](../ROAD_ACCESSIBILITY_AUDIT.md), validate car switch clearance and AI shape, qualify remote reverse and stuck handling. Then extract shared match lifecycle for B before implementing pursuit and racing.

## 18. Decisions requiring owner approval

No new local authorization needed. Human acceptance, external commitments and any public launch remain owner decisions.
