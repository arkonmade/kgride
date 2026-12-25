# Phase 2 measurements

## Reproduction
Use README.md on the same Windows host with Vite dev on loopback. All browser checks used Playwright Core and headless Edge with --enable-unsafe-swiftshader. The narrow viewport emulates touch, without mobile CPU throttling. Keep the same device and browser settings for comparisons. Callbacks measure browser scheduling. They do not prove GPU presentation rates.

For the original baseline, use the local 8c50021 snapshot with the updated tools/smoke.mjs harness. Run node tools/smoke.mjs baseline. The harness waits 2.5 s after canvas creation and counts animation callbacks for four seconds at rest. Each stage passed tsc, the Vite production build and smoke tests for pedaling, braking, steering and reset. Local screenshots use data/<stage>-desktop.png and data/<stage>-mobile.png.

| Stage | Desktop 980 x 600 callbacks/s | Touch 390 x 844 callbacks/s | Main page world bytes |
|---|---:|---:|---:|
| baseline |60.12|60.08|215913|
| roads |60.10|60.07|215913|
| architecture |60.15|60.08|215913|
| environment |60.16|59.82|215913|
| stream |60.09|60.06|78985|
| terrain |60.08|60.05|39765|
| bike |60.08|60.08|39765|
| final (vector markings) |60.11|60.07|39765|
| phase2 (background restored) |60.08|60.06|40080|

The main page resource timing excludes worker loads. Counting the bootstrap file and 25 spawn tiles on disk, uncompressed world JSON fell from 310,927 to 230,175 bytes (26%). JavaScript is separate. The production worker grew to 128.13 kB because it now builds geometry and paints roads.

## Ride checks
- tools/check_world.py compared the local checkpoint with compiler output. All 2,262 road segments, 1,285 building rings with heights and seeds, spawn, places, trees and exported tile elevations matched. There are 36 pilot and 42 peripheral scenery tiles.
- tools/ride.mjs made 10 forced tile changes. All five returns showed 92 GPU geometries and 12 textures. It then rode 46.4 m over a tile edge in 6.14 s. At spawn, renderer.info.render.calls decreased from 115 in the terrain pass to 74 after reducing distant props and limiting far clipping. Counters are per renderer and viewpoint. They do not measure total process memory.
- tools/avenue.mjs steered with keyboard events along KG 2 Avenue. The ride traversed seven tile centers over 1,109.7 m in 107.23 seconds with 6,350 callbacks (59.2/s). The 95th percentile interval was 16.8 ms. This is a short route check. Physical GPU, thermal, mobile and multi-hour memory behavior remain unverified.

## Visual review
Compare data/baseline-desktop.png and data/phase2-desktop.png at the same spawn. The first road pass had blurry paint. The later mesh pass restores clear lane edges and curb relief. Distant roads, entrances, estimated crossings and generic architecture still require local visual review. The reference mirror README informed the separation of worker tasks and world files. No reference implementation or assets were imported.
