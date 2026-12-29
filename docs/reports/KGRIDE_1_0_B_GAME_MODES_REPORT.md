# KGRide 1.0 | B · Competitive modes

## 1. Executive summary

Mode-aware rooms, host course editing, graph builder, ordered gates, timer, equal-time winners, two-lap circuit, independent free path, single-rider trials and visible pursuit.

## 2. Objectives and approved scope

Share lifecycle and server control across new games.

## 3. Starting project state

Clean main aaf53db. Only Find Me had a competitive service.

## 4. Implementation completed

Mode-aware rooms, host course editing, graph builder, ordered gates, timer, equal-time winners, two-lap circuit, independent free path, single-rider trials and visible pursuit.

## 5. Current user capabilities

Start a trial or create a private event. Pick start and destination on the map. View routes on the minimap and race again.

## 6. Missing or incomplete functionality

No arbitrary citywide courses, spectator tools, standalone offline race mode or physical tuning signoff.

## 7. Product vision alignment

Build replayable competition on the existing guest rooms.

## 8. Architecture and technical decisions

Protocol 3 uses server poses, input sequence checks, readiness, capture sight tests and reconnect grace. Time trial requires one rider. Chase gives the runner eight seconds before a two-minute pursuit.

## 9. Before-and-after metrics

648 selectable graph points. KG 2 browser trial 18 gates, 16.34 s. Eight sockets across four rooms. Both fixed riders finished in 17.38 s and free-route riders in 16.32 s.

## 10. Testing methodology and hardware

Local Windows i7-1255U, Node 26.15.1 and Edge automation where applicable. Touch is emulated. No internet load or real phone certification.

## 11. Passed, failed and unperformed tests

testModes, testModeRooms, testWire --review, testMatch, testRaceBrowser and testCircuit. Browser selection reversed then restored endpoints. Live Chase reached pursuit. Simulations covered capture and all three vehicles on two laps.

## 12. Visual evidence and reproduction instructions

[Course](http://127.0.0.1:5173/data/trial-lobby.png) and [race](http://127.0.0.1:5173/data/trial-driving.png).

## 13. Known bugs and technical debt

Countdown and pursuit reuse internal phase labels. Generated courses are approximate, clients receive gate arrays repeatedly, exact ties share first and all racers remain until completion or timeout.

## 14. Files created, modified, archived and removed

src/meet.ts, protocol.ts, matchUI.ts, raceUI.ts, tools/courses.mjs, rooms.mjs, match.mjs, testModes.mjs, testRaceBrowser.mjs, testModeRooms.mjs, testCircuit.mjs and testWire.mjs. No historical artifacts removed.

## 15. Git status, checkpoints and working tree

9afef63 local milestone. Evidence checkpoint follows on main. No push.

## 16. Roadmap progress

Package B within the existing authorized programme. Review build only.

## 17. Recommended next steps

Test disconnected leaders, DNF fairness, custom loops, high latency and full human Chase sessions. Improve guidance before wider release.

## 18. Decisions requiring owner approval

Routine local continuation authorized. Owner approval remains required for external accounts, spending, public deployment and legal commitments.
