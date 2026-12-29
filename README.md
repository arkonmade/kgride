## KGRide local review

Run `npm run review` from the installed project and visit [port 4183](http://127.0.0.1:4183/). Use **My profile** to start saving progress. This protocol 3 review uses a separate database from port 4182. [ZIP and operator guide](docs/LOCAL_REVIEW.md) · [Current assessment](docs/reports/KGRIDE_1_0_RELEASE_CANDIDATE_UPDATE_02.md). Earlier startup and protocol notes below are historical.

---

## Driving the hatchback

With Node 26 on this Windows checkout, run `npm ci` for a fresh install, then `npm start`. Open [KGRide](http://127.0.0.1:4182/). Choose **Change ride → Hatchback**, choose a clear road and land. Accelerate with W or Up, brake with S or Down, steer with A/D or Left/Right and use C to switch cameras. From a stop, hold W and S together to reverse, or hold Gas and Brake on touch. Release both to stop reversing. In a narrow spot use Back up in solo or Reset. Protocol 2 requires refreshed clients. Use only the printed private address on trusted Wi-Fi.

[Road review](docs/ROAD_ACCESSIBILITY_AUDIT.md) · [Current local release assessment](docs/reports/KGRIDE_1_0_RELEASE_CANDIDATE_UPDATE_01.md)

---

## Local driving and recovery

Run `npm start` from the installed project and open [KGRide](http://127.0.0.1:4182/). Use the printed LAN address on trusted Wi-Fi. Keep the terminal running. In solo riding, stop against an obstacle and choose **Back up** when a recent clear position exists. Otherwise use Reset. See the [road audit](docs/ROAD_ACCESSIBILITY_AUDIT.md) for development checks.

---

# KGRide | Ride. Race. Hide. Chase.

For multiplayer on a trusted private Wi-Fi network run `npm.cmd start` with Node 26 after installing dependencies. Keep the terminal open and use the printed LAN URL on port 4182. Vite dev alone does not start rooms. See [startup and recovery](docs/MULTIPLAYER_STARTUP_GUIDE.md).

Two-vehicle Free Roam and private Find Me by Arkon Studio. Run npm ci and npm run dev -- --host 127.0.0.1. Open [Kigali](http://127.0.0.1:5173/), select Change ride, then Start ride. W accelerates, A/D turn, S brakes, C toggles view. Drag to look around. On touch use Pedal or Gas, Brake, Left, Right and the view button. Stop fully before Pause and Switch ride. R restarts. For private LAN multiplayer use Node 26 and the [Find Me playtest guide](docs/MULTIPLAYER_PLAYTEST_GUIDE.md). No accounts.

Run npm run build. With Edge installed and Vite on 5173 run node tools/pivotBuild.mjs, node tools/playPivot.mjs, node tools/pivotTouch.mjs, node tools/pivot.mjs final, node tools/explore.mjs 69 and node tools/validate5.mjs pivotFinal. The geography checks use Python and the local GIS prerequisites below. Evidence stays in ignored data/. See [status](docs/PROJECT_STATUS.md) and [roadmap](docs/ROADMAP.md).

---

## Pre-pivot reference | Historical context only

# KGRide v0.1 - Phase 4 | Arkon Studio


A local cycling simulator covering a connected part of central Kigali. Compiled data lives in public/world and public/city. No API keys or Python setup are needed to ride.

## Ride
Use Node 22.12+ and npm. In PowerShell run

```
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1 --strictPort
```

Open http://127.0.0.1:5173/ in a browser with WebGL2 and worker OffscreenCanvas support. W or Up pedals, S or Down brakes, A/D or Left/Right steers, R resets. Touch controls appear on coarse pointers and narrow displays. The connected region covers 25 square kilometres with a 20 m outer margin. Turn in place or reset if blocked.

## Verify
With Vite on port 5173 and Microsoft Edge installed, run from the project root in another terminal.

```
npm.cmd run build
node tools/smoke.mjs current
node tools/ride.mjs
node tools/avenue.mjs
py tools/check_world.py
```

The build runs the TypeScript checker first. The smoke test saves data/current-desktop.png and data/current-mobile.png and measures browser callback cadence. Use another label to retain comparison shots. The ride test uses the development-only ?bench hook for tile changes and GPU resource counters. The avenue test follows KG 2 Avenue via keyboard events. Both use headless Edge. The Python regression test requires the local 8c50021 checkpoint and the original source snapshot. See PERFORMANCE.md for the protocol.

## Recompile locally
Use Python 3.13 from the repository root. These commands download public data on the first run. Preserve the cache for repeat builds.

```
py -m pip install --target data/libs -r tools/requirements.txt
py tools/places.py
py tools/compile.py
```

The Overture archive is release-specific. If it expires, update the release in tools/places.py and use a fresh range cache. Without data/places.json the compiler omits place labels. OSM is a live extract, so later downloads can change counts and spawn. See ARCHITECTURE.md for geography, limitations and credits.

## Local visual review

Open [the comparison](http://127.0.0.1:5173/tools/comparison.html) while Vite is running. Drag the split or use the range control. The ignored data/ directory holds the local captures, so a clean checkout needs screenshots. For the original views run the current tools/views.mjs harness against Phase 2 (9a33b66) with label before21 and node tools/smoke.mjs before21. For this build run node tools/views.mjs after21 and node tools/smoke.mjs after21. Use the same server port, browser, zoom and hardware. Keep these labels separate to retain both sets.

The current compiler additionally reads data/dem.tif, downloading the public Copernicus tile if absent. The runtime uses the small derived skyline.json. See ARCHITECTURE.md for credits and feature provenance.

## Phase 2.2 local review

Run npm.cmd run dev on loopback and open [KG 2 comparison and ride](http://127.0.0.1:5173/tools/corridor.html). Press P in the simulator or [open diagnostics](http://127.0.0.1:5173/?perf). See [acceptance instructions](docs/ACCEPTANCE.md) and [asset register](docs/ASSETS.md). Captures remain in ignored data/ and are absent from production builds.

## Explore Kimihurura

Drag the city to pan. Use the wheel or +/- to zoom and the curved arrows to rotate. Click a road or the north-up minimap, or search for a listed place and press Enter. Select Start ride when the nearby road is ready. Reduce motion skips descent and suppresses cycling bob and roll. Open /?ride for immediate cycling at the original spawn.

While riding, drag the scene to look around and release to recenter. R resets to the chosen start. Pause or Escape opens sound, volume, graphics, fullscreen, share, restart and overview controls. Sound starts disabled. Economy limits pixel ratio and turns shadows off. Share location displays a link and attempts to copy it. The receiving device needs access to the same server. A loopback link only works locally.

For local review with Vite running use node tools/explore.mjs 35 and node tools/demo.mjs. The scripts write ignored data/phase35-*.png, data/arrival.webm and data/freelook.webm. The two silent canvas recordings omit HTML controls. [Overview](http://127.0.0.1:5173/data/phase35-overview.png), [portrait](http://127.0.0.1:5173/data/phase35-welcome.png), [arrival](http://127.0.0.1:5173/data/arrival.webm), [free-look](http://127.0.0.1:5173/data/freelook.webm).

## Central Kigali owner review

Open [Kigali](http://127.0.0.1:5173/) and use the search box, or open the [Convention Centre](http://127.0.0.1:5173/?at=1099.90,-40.40), [Kigali Heights](http://127.0.0.1:5173/?at=968,-227.73) or [KN 5 Road crossing](http://127.0.0.1:5173/?at=714.10,-330.06). These links choose a nearby road. OSM geometries and Overture labels do not establish legal access. In the simulator, travel southeast on KN 5 Road to cross the former pilot limit and approach the roundabout.

See [Phase 4 results](docs/PERFORMANCE.md), [compiler and attribution](docs/ARCHITECTURE.md), [landmark evidence](docs/ASSETS.md) and [ordered coverage review](docs/ROADMAP.md). Preserve public/world as the Phase 3 baseline. The earlier recompile instructions concern the original pilot only.

### Repeat the regional tests

Use the root directory, Python and Edge. Run npm.cmd run build first. Keep the development server on loopback port 5173 for the interactive checks. For comparable timing run the tests sequentially.

    py tools/check_world.py
    py tools/check_corridor.py
    py tools/check_city.py
    py tools/bench_tiles.py public/city
    node tools/explore.mjs 40
    node tools/smoke.mjs phase4
    node tools/ride.mjs
    node tools/avenue.mjs
    node tools/recovery.mjs
    node tools/city.mjs
    node tools/sweep.mjs
    node tools/preview_city.mjs
    node tools/corridor.mjs --city
    node tools/corridor.mjs --city --profile
    py tools/report_city.py

The two endurance commands each take 30 minutes. They use ports 5174 and 5176. The preview test uses 4175 and closes automatically. The logs and screenshots in data/ are local only and reruns replace them. Both endurance commands now use the final code. The first historical run used the pre-tuning cache.

### Physical testing

1. On the desktop run npm.cmd run build and node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4173 --strictPort. Open http://127.0.0.1:4173/?perf with browser hardware acceleration enabled. Record CPU, GPU, browser, resolution, pixel ratio, graphics setting and refresh rate.
2. On a phone, stop preview and replace 127.0.0.1 in both command and URL with the computer's private IPv4 address on the same trusted Wi-Fi. Use production preview only. Avoid port forwarding and stop preview with Ctrl+C after testing. Record phone model, OS, battery and temperature conditions.
3. Test aerial zoom, pan, rotation, place selection and descent. Switch quickly between the Turkish Embassy, Kigali Heights and Convention Centre. Toggle offline in desktop developer tools before selecting an uncached destination. Confirm the rider remains in overview until reconnection and a valid tile response.
4. Ride KN 5 Road in both directions across X 750 m for 30 minutes. Inspect surface seams, railings, building collision, terrain contact and the dome from several angles. Return to KG 2 Avenue. Recheck pause, restart, sound after a gesture, volume, free-look, keyboard and touch steering, fullscreen when supported, shared links and motion reduction. On mobile rotate the screen, use simultaneous steering and pedaling, and compare Economy with High.
5. Use P or ?perf to record mean and p95 interval, draw calls, triangles, resources and loading latency every five minutes at the same view. Compare against PERFORMANCE.md. Check browser memory separately and verify that returning to a previously warmed route does not continually increase usage.
