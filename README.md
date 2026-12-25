# KGRide v0.1 - Phase 2.1 | Arkon Studio


A local first-person cycling pilot in Kimihurura, Kigali. Compiled data is in public/world. No API keys or Python setup are needed to ride.

## Ride
Use Node 22.12+ and npm. In PowerShell run

```
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1 --strictPort
```

Open http://127.0.0.1:5173/ in a browser with WebGL2 and worker OffscreenCanvas support. W or Up pedals, S or Down brakes, A/D or Left/Right steers, R resets. Touch controls appear on coarse pointers and narrow displays. The pilot ends 730 m from the origin on each axis. Turn in place or reset if blocked.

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

Run npm.cmd run dev on loopback and open [KG 2 comparison and ride](http://127.0.0.1:5173/tools/corridor.html). Press P in the simulator or [open diagnostics](http://127.0.0.1:5173/?perf). See [acceptance instructions](ACCEPTANCE.md) and [asset register](ASSETS.md). Captures remain in ignored data/ and are absent from production builds.
