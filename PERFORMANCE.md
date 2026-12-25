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

## Phase 2.1 | visual review pending

Compare the local Phase 2 checkpoint 9a33b66 with the refinement using [the slider](http://127.0.0.1:5173/tools/comparison.html). Screenshots are local testing artifacts under ignored data/. tools/views.mjs uses 1280 x 800, fixed yaw from the same spawn tuple, identical stationary terrain pitch, 72 degree vertical FOV, and the same sun vector, intensity, hemisphere light and sky. Shadow filtering, materials and haze are intentional treatment changes. The portrait pair uses the 390 x 844 smoke viewport. Edge decoded both images in each pair and the linked sliders passed keyboard checks.

| Measure | Phase 2 | Phase 2.1 |
|---|---:|---:|
| Desktop stationary callbacks/s | 60.11 | 60.10 |
| Touch emulation stationary callbacks/s | 60.06 | 60.07 |
| Spawn render calls at 1280 x 800 | 74 | 85 |
| Spawn renderer geometries | 100 | 89 |
| Spawn renderer textures | 17 | 25 |
| Spawn world JSON bytes | 230175 | 252536 |
| Main page world bytes | 40080 | 58445 |
| Production worker kB | 128.13 | 131.90 |

The full spawn world grew 9.7 percent, including 18,365 bytes of skyline profiles and 3,996 bytes of optional mapped boundary data. This counts JSON files on disk and excludes JS, compression and transport headers. Main page timing excludes worker loads. Render calls rose about 15 percent. Scene complexity differs by position. The bend used 80 calls versus 72 and the ridge used 82 versus 74.

- First material pass. The browser exposed a shader directive formatting error after the build passed. Repaired and reran matched camera and smoke checks.
- Foliage and frontage. Screened trees and masonry improve enclosure but nearby leaves can look flat. The metallic roof treatment is most visible from elevated angles. At the bend, compare the edge line, drainage slots, vegetation and gaps between walls. There is no field verification of individual gate locations, garden styles or species.
- Timing. One pre-cache skyline pass measured 55.38 desktop and 57.02 touch callbacks/s. After caching shadow updates, desktop checks ranged from 58.35 to 60.10. Headless Edge results are not physical phone or GPU benchmarks. Run the checks sequentially.
- Collision regression. A procedural wall stopped the first avenue run at 70 m. Only mapped non-gate spans from the new frontage layer now block travel. Garden planting and inferred walls remain decorative. The original unmodified avenue harness then completed 1109.49 m across seven tile centers in 107.05 s, 6321 callbacks and 16.9 ms p95.
- A development-only readiness race allowed an empty queue to report ready before the first frame. After correction the transition harness measured 25 resident tiles at spawn and 86, 86, 86, 87, 87 geometries with 18 textures on all five returns. The 46.39 m ride logged 346 callbacks over 6.124 s and 16.8 ms p95. This passes the existing resource tolerance without establishing multi-hour stability.
- Geography. The original 2,262 distinct road segments, 1,285 footprint rings and their seed/height values, original tree and place lists, spawn and all exported tile elevation samples passed tools/check_world.py. Existing controls and the 730 m axis limit remain unchanged.
- Final avenue repeat with the readiness fix passed over seven tile centers. It covered 1109.68 m in 107.30 s with 6335 callbacks (59.04 per second) and 16.9 ms p95.
