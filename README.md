# KGRide v0.1 · Arkon Studio

A local first-person cycling pilot in Kimihurura, Kigali. Compiled data is in public/world. No API keys or Python setup are needed to ride.

## Ride
Use Node 22.12+ and npm. In PowerShell run

```
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1 --strictPort
```

Open http://127.0.0.1:5173/ in a WebGL2 browser. W or ↑ pedals, S or ↓ brakes, A/D or ←/→ steers, R resets. Touch controls appear on coarse pointers and narrow displays. The pilot ends 730 m from the origin on each axis. Turn in place or reset if blocked.

## Verify
Run npm.cmd run build for type checking and bundling. With Vite running on port 5173 and Microsoft Edge installed, run node tools/smoke.mjs from the project root. Create the ignored data directory first if missing. Screenshots go to data/desktop.png and data/mobile.png. The test uses headless Edge with software WebGL and touch emulation.

## Recompile locally
Use Python 3.13 from the repository root. These commands download public data on the first run. Preserve the cache for repeat builds.

```
py -m pip install --target data/libs -r tools/requirements.txt
py tools/places.py
py tools/compile.py
```

The Overture archive is release-specific. If it expires, update the release in tools/places.py and use a fresh range cache. Without data/places.json the compiler omits place labels. OSM is a live extract, so later downloads can change counts and spawn. See ARCHITECTURE.md for geography, limitations and credits.
