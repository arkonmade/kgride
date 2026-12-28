## Corrective follow-up

[Current regression report](reports/PIVOT_PHASE_4_1_1_REPORT.md) and [launch instructions](MULTIPLAYER_STARTUP_GUIDE.md). The owner's latest attempt was blocked at connection. All new human ratings are untested. Earlier results below are historical.

---

# Find Me | Local test results

## Owner evidence and limits

The owner verified the nine Free Roam actions on two physical devices. [Status](PROJECT_STATUS.md) records the steps. Prior review scores remain bicycle and motorcycle appearance 6 each, animation 5, first and third person 5 each, motorcycle handling 6, steering/braking 6, environment 5, UI 7 and overall enjoyment 6. The reported average was 5.6. No newer score. All Find Me tests here are automated on one PC. No human match, Wi-Fi compatibility, sustained soak, public service or security certification.

## Browser walkthrough

Start the [game service](MULTIPLAYER_PLAYTEST_GUIDE.md) and local evidence server with npm.cmd run dev -- --host 127.0.0.1. [Host](http://127.0.0.1:4182/?meet=private) and [join](http://127.0.0.1:4182/?meet=join) in independent contexts. Never give a friend the loopback address. Only use the printed private LAN URL on other devices.

[Full two-browser walkthrough](http://127.0.0.1:5173/data/find.webm) runs 474.715 s with 341 frames reported during full-file browser playback. Both pages are live WebSocket clients, scripted with keyboard input. Match timers run at normal speed. Screen sampling is sparse, especially during the survival wait, with an interval of 1.8 s plus screenshot overhead. The video predates the full-arena inset and final entry validation. See the subsequent touch screenshots for the updated layout. The clip tests mechanics, not a difficult pursuit. The Hider stayed near the starting lane in the first round. In the second round the Seeker deliberately remained still.

1. [Mode](http://127.0.0.1:5173/data/find-mode.png), [private lobby](http://127.0.0.1:5173/data/find-lobby.png), [ready](http://127.0.0.1:5173/data/find-ready.png), [assignment](http://127.0.0.1:5173/data/find-roles1.png).
2. [Hider](http://127.0.0.1:5173/data/find-hide.png), [locked Seeker](http://127.0.0.1:5173/data/find-locked.png), [search region](http://127.0.0.1:5173/data/find-clue.png), [encounter and hold](http://127.0.0.1:5173/data/find-capture.png).
3. [Kato caught Aline](http://127.0.0.1:5173/data/find-results.png) at 49 s including hiding. Kato +100, Aline +10. [Rematch](http://127.0.0.1:5173/data/find-rematch.png), [rotation](http://127.0.0.1:5173/data/find-rotate.png), [Kato survived](http://127.0.0.1:5173/data/find-survival.png) at 345 s, +100. Idle Aline received zero. Returned to lobby and then Free Roam in the same pages.
4. [Touch and boundary](http://127.0.0.1:5173/data/find-touch.png), [eight guests, encounter and clue inset](http://127.0.0.1:5173/data/find-touch-search.png). Two real browser connections plus six scripted test sockets. These extra test sockets are not human evidence. New runs of findLoad suffix the capture names with the guest count.

## Checks and reproduction

Run node tools/NAME.mjs with the names below. Use Node 26, installed Edge and both servers.

- **testMatch** covers A–F, G–P and Q–U at the state level. Injected monotonic times, denied solo start, host check, lock, movement, role rotation, replayed controls, invalid command classes, visibility, distance, hold reset, successful capture, double finish, survival, stationary Hider, zero idle reward, expiry, token replay, reconnect and cancellation. A mapped four-metre obstruction between (−178,68) and (−174,68) suppressed both directions and capture for over three simulated seconds. Motorcycle edge probe stopped inside the boundary. Fixtures set poses for obstruction and distance checks only.
- **testWire** inspects actual frames. Malformed JSON, invalid vehicle, null coordinate, burst, missing room, duplicate token, late join, non-host start, forged role, points, clock, capture, victory, Locate, bike switch, return, lobby, Free Roam and pose requests. Seeker remained locked with only self visible during Hider motion. No clue or distance track during hiding. Private identity recovered with a filtered view, host left, successor received cancellation with zero, empty code expired. Repeated finish is tested in memory. No client result message is accepted. No separate map, navigation or spectator channel. Production excludes the development rideTest interface. Route review was by inspection, not exhaustive protocol fuzzing. A compromised LAN or host can inspect other connections.
- **findWalk** covers A, C–K, L, O, S–V at the browser level as described above. **findLoad 2** and **findLoad 8** cover W–X with mobile emulation, timing, synchronized phase reception and Seeker touch movement visible to the Hider. **benchMatch** measures repeated server ticks and checks 25-point teammate and inactive awards. **discovery** passed public and private grouping, LAN invite on host, room codes, vehicle markers, Locate, interruption, rejoin, isolation, eight guests, ninth refusal and Solo.
- npm.cmd run build passed with the existing Three.js size warning. **handling**, **pivotBuild**, **playPivot 69**, **pivotTouch**, **explore 69**, **validate5 find3** passed. Geography checked 400 tiles, 8338 border samples, 41 seam crossings, 2262 original roads and 430.87 m benchmark. Six-tile ride stopped at mapped access restriction after 983.44 m. Suite includes junctions, activity, recovery and district navigation.

## Failures and unperformed checks

Initial player list covered Ready and portrait HUD covered speed. Both corrected and recaptured. Near-zero negative coordinates produced an out-of-range relief index. Clamped sampling and reran the boundary probe. First hold fixture left throttle active. Corrected the fixture and retained continuous-hold assertions. Initial Vite SSR and recording runs timed out during a host interruption. Geography passed on rerun. The second walkthrough completed gameplay and saved the file, then its four-second playback assertion failed with five frames. Full-file playback independently succeeded. The harness now waits for playback end. The entire walkthrough was not repeated after that harness edit. Frame p95 missed target. No actual device competition, sustained load, eight rendering devices, hostile network testing, human balance rating or separate multi-device motorcycle match.

## Inventory

Added src/protocol.ts, src/matchUI.ts, tools/arena.mjs, match.mjs, benchMatch.mjs, testMatch.mjs, testWire.mjs, findLoad.mjs and findWalk.mjs. Modified src/main.ts, garage.ts, navigation.ts, meet.ts, style.css and tools/rooms.mjs. Added both phase reports, this page, FIND_ME_GAME_DESIGN, MATCH_LIFECYCLE, MULTIPLAYER_SECURITY, COMPETITIVE_MOVEMENT and MULTIPLAYER_PLAYTEST_GUIDE. Updated README plus governance, status, roadmap, design, modes, progression, vision, vehicle, camera, multiplayer, cleanup, architecture, assets, performance and readiness documents. No public data, owner HTML or prior report modified.
