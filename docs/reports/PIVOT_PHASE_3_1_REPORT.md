# KGRide | Phase 3.1 connectivity recovery

## 1. Executive summary

A reachable Vite page masked a stopped room service. The original server restored public entry. Startup and retry behavior were then improved.

## 2. Objectives and approved scope

Restore local multiplayer, consolidate launch, make failures recoverable and quantify performance.

## 3. Starting project state

Clean main 823f221. Phase 1 accepted, Phase 2 conditional. Owner blocked at entry before any rating. Earlier physical Free Roam success remains historical.

## 4. Implementation completed

npm start builds, starts and probes the preview and room service. It detects port conflicts, enumerates private addresses and prints verified links. Added health, protocol and stale-session checks.

## 5. Current user capabilities

Solo, public rooms, private invitations, player discovery and manual reconnection. A new host process requires fresh rooms.

## 6. Missing or incomplete functionality

No persistent rooms after restart. Separate phone retest and human balance review remain open. No internet service, racing, Chase, accounts, commerce or expanded map.

## 7. Product vision alignment

Friends can use one game address for local social play. No new enjoyment rating has been inferred.

## 8. Architecture and technical decisions

One Vite preview process owns HTTP and WebSocket listeners on the same fixed port. The existing dev command is for source inspection only. No firewall changes.

## 9. Before and after measurements

[Performance report](../PERFORMANCE_RECOVERY_RESULTS.md). Revised p95 18.6–18.7 ms for two, 18.9–19.0 ms for eight on comparable runs. Higher contention missed both targets. Observed movement delay 277 to 152 ms and 238 to 89 ms. No consistent cold startup gain.

## 10. Testing methodology and hardware

Core i7-1255U, Windows, headless Edge 159, Iris Xe D3D11. Two browsers on one host plus six sockets for eight. No external player. Detailed sample sizes in performance report.

## 11. Passed, failed and unperformed tests

Production build, type check, live wire and state checks passed. Normal-timer recording reached both wins, assigned 100/10 then 100/0 and returned to Free Roam. Independent browser contexts verified startup, public and private sessions, protocol mismatch handling, interruption and rejoin. The final discovery, eight-slot meeting, vehicle, recovery and geography tests passed. Minimum meeting separation 4.023 m. All 400 tiles and 8338 border samples passed. KG 2 reached the mapped restriction at 984.23 m over six tiles with p95 17 ms. All 21 evidence links responded. Frame and touch targets missed in the contention run. No new physical-device, internet, sustained load or human enjoyment qualification.

## 12. Visual evidence and reproduction instructions

[Screenshots and normal-speed recording](../MULTIPLAYER_CONNECTIVITY_REGRESSION.md) and [Windows instructions](../MULTIPLAYER_STARTUP_GUIDE.md). Assets are local and ignored.

## 13. Known bugs and technical debt

Under load, GPU and submission stalls and client scheduling can delay movement. Plaintext guest sessions require trusted Wi-Fi. LAN address can change. Prior handling, camera and presentation concerns remain.

## 14. Files created, modified, archived and removed

Added tools/reconnect.mjs and profile31.mjs, both revision reports and the startup, regression and performance pages. Modified package.json, src/meet.ts, protocol.ts, matchUI.ts, tools/rooms.mjs, pivot.mjs, findLoad.mjs, findWalk.mjs, README and project documents. No archives, public data, owner HTML or previous reports removed or edited.

## 15. Git status, checkpoints and working tree

Local main. 2814949 diagnosis, 9ab4d00 startup, 22a3953 measured changes. See git log --oneline 823f221..HEAD for evidence and final documentation. No push or deploy.

## 16. Roadmap progress

Phase 3 and limited 4.1 remain unaccepted. Corrective work only.

## 17. Recommended next steps

Run npm.cmd start after a restart. Check /health, verify two physical devices and compare the room code.

## 18. Decisions requiring owner approval

Owner to accept or request revisions after real-device review. No later phase, public deployment or GitHub push authorized.
