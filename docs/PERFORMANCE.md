## Protocol 3 local package

Edge with software WebGL permitted, Windows i7-1255U. Measured 120 animation frame intervals after accelerating above 5 km/h in solo. Desktop 1100×740 p50/p95/p99 16.8/19.2/20.4 ms, touch viewport 390×844 16.6/19.0/20.9 ms. No claim of sustained phone performance. Eight sockets across four local rooms passed. Circuit simulations reached 162 gates using controls at 50 ms intervals. Bicycle 326.5 s, motorcycle 316.9 s, car 321.35 s at limited simulated speed.

At eight clients per full room, 1K, 10K, 100K and 1M would require at least 125, 1,250, 12,500 and 125,000 rooms respectively. These are occupancy calculations only. A 32-room process cap implies at least 4, 40, 391 and 3,907 such processes even before CPU, database, bandwidth or redundancy allowances. No cluster or gateway has been tested or deployed.

---

## Final combined run

validate5 rcA4 at 948e48d passed including tile recovery, geography and KG 2. The bicycle travelled 983.57 m over six tiles in 100.268 s including stop detection, 5,904 frames at p95 16.8 ms. The 688caa0 comparison measured 983.45 m and p95 16.8 ms. No measurable change at this precision.

---

## Hatchback measurements | 948e48d

Windows i7-1255U, Edge via Playwright, SwiftShader allowed. Production testCar captures 100 animation intervals while coasting after reaching 12 km/h. Desktop 1080×720 p50/p95 16.6/16.8 ms, emulated touch 390×844 16.7/16.8 ms. These brief samples do not measure sustained driving. The two-browser WebM replay decoded 46 frames in 4.263 seconds while other tests ran. Capture cadence is separate from display cadence.

The 60 Hz motorcycle wall escape measured 0.417 seconds versus 0.717 previously. Car escape including reverse took 0.8 seconds at 30 and 60 Hz. The 60 Hz car reached 10 m/s in 2.383 seconds. Static passing scenarios use the real movement integrator and fixed synthetic traffic paths.

Eight localhost WebSocket clients received 9.46 updates/s per client for 12.049 s (3,649 B/s down, 320 B/s up per client). Eight car starts were clear with 4.023 m minimum separation. In-process benchMatch --car with eight steering participants and no throttle recorded p95 simulation 0.541 and 0.451 ms, serialization 0.130 and 0.105 ms across two 500-tick runs. This excludes network and rendering. No physical phone, internet load, capacity at 1K or above, endurance or security certification.

---

## Package A road recovery | bc0f0bd

Windows i7-1255U, Edge automation, software WebGL permitted. The KG 2 benchmark (node tools/avenue.mjs, 980 by 600) covered 983.446 m in 104.245 s including the stop timer, six tiles and 6,161 frames. p95 interval 16.8 ms. The separate 390 by 844 touch emulation (node tools/pivotTouch.mjs) reported 16.4/19.1/20.1 ms at sorted samples 50/95/99, 63 calls and 372,176 triangles. Five returns in the interrupted validation suite recorded identical counts of 92 geometries and 21 textures. A separate activity sample reached 1,138 ms at tile p95. This needs isolated profiling.

There was no paired pre-change timing run. Do not infer an improvement, sustained phone performance or server capacity. See [road survey](ROAD_ACCESSIBILITY_AUDIT.md) for source comparisons and [release assessment](reports/KGRIDE_1_0_RELEASE_CANDIDATE_REPORT.md) for capacity limits.

---

## Connectivity revision

[Phase 3.1 controlled comparisons and caveats](PERFORMANCE_RECOVERY_RESULTS.md). The prior review below ran under different host conditions.

---

## Phase 3 and limited 4.1 | Local review

Windows, i7-1255U. Headless Edge via Playwright, 980×600 desktop, 390×844 touch. Find Me reported Edge 159.0.4402.78, Intel Iris Xe via ANGLE D3D11. Solo used the same channel with SwiftShader allowed, renderer unlogged. No fixed system load or power settings. One host. No extrapolation to phones.

### Solo, tools/pivot.mjs

Two repeats each before and after using the same 25-tile startup workload, default solo activity, 80 rAF samples. Times in ms. p99 is the maximum in these short samples. Browser heap in decimal MB. Local files use pivot-{start3,again3,end3,last3}{false,true}.json.

|Run|Ready|Frame p50/95/99|Calls|Triangles|Heap|Tile p95|
|---|---:|---|---:|---:|---:|---:|
|Before desktop 1|6358|41.7/97.2/136.6|99|477394|71.4|1472|
|Before desktop 2|8795|52.2/132.5/185.1|98|477706|62.8|1906|
|After desktop 1|6954|29.1/53.2/89.2|99|479740|73.4|1623|
|After desktop 2|6801|27.4/53.5/107.2|99|479980|66.8|1576|
|Before touch 1|5232|15.5/86.4/194.9|61|342093|70.8|874|
|Before touch 2|5351|29.7/98.3/183.4|59|340788|62.2|913|
|After touch 1|4514|19.5/40/78.1|61|342031|68.7|832|
|After touch 2|4271|18.2/35.1/49.3|61|342067|65.3|840|

The new solo samples were faster than the two immediate baselines in frame p95, but startup remains slower than the older 3.05/2.32 s reference. Worker and draw workloads remain substantial. Last binaries completed at 1.56–1.65 s desktop and 0.99–1.07 s touch, well before ready. No causal claim. The active multiplayer module is dynamically loaded. Production JS 833871 → 841841 bytes, multiplayer chunk 16.62 kB raw / 7.25 kB gzip. Asphalt 731.71 kB and fleet GLB 1628.14 kB unchanged. The large Three.js chunk warning persists.

### Concurrent browsers

tools/findLoad.mjs 2 and 8, two rendered browsers with zero or six additional scripted sockets, no AI. Two successive 120-interval desktop samples during search per session. Bytes/s are inbound application JSON, excluding framing. Time from touch injection to observing movement on the other page includes automation overhead. Phase gap is absolute difference in client reception of Hiding, not clock accuracy over the internet.

|Guests|Frame p50/95/99 ms|Heap MB|Bytes/s|Hz|Phase gap ms|Touch ms|
|---|---|---|---|---|---|---|
|2|30.2/53.9/61.3 and 30.5/59.3/65.4|69.4/62.5|5757/5835|9.38/9.49|6|261|
|8|44.5/73.3/79.7 and 45.2/75.1/94.1|69.3/72.0|15448/15616|9.39/9.50|10|321|

Free Roam discovery measured 33.6/75.9/89.9 and 37.4/68/81.8 for two and eight. Earlier measurements ranged from 19.3 to 37.2 p95 and 20.4 to 37 respectively, with ~125 ms observed delay. The six-tile KG 2 run during recording reached 983.44 m at p95 83 ms. **The 33.3 ms goal was missed.** The earlier hardware backend was not confirmed. Do not attribute this variability solely to competition.

### Cost investigation

Node preview and server combined, example five-second CPU/RSS windows with two guests 109/94 ms at 91.2 MB, eight 267/280 ms at 98.0/97.7 MB. In tools/benchMatch.mjs, 500 simulated search ticks per run, four p95 simulation measurements ranged 0.039–0.301 ms for two and 0.398–0.512 ms for eight. Corresponding recipient projection and JSON times 0.023–0.099 and 0.264–0.385 ms. Local Node microbenchmark of seven exterior pose updates over 2000 iterations p95 0.351 ms stationary and 0.231 moving, excluding drawing. No evidence to justify replacing ws or the movement engine.

The server suppresses unchanged lobby/result frames, keeps 10 Hz active snapshots and caps send buffers. Clients reuse reduced-detail remote models, skip competitive Locate row work and keep existing 140 ms map throttling. Network and animation microbenchmarks do not isolate GPU draw time. Browser scheduling, competing workloads and GC remain possible factors. Heap samples do not establish memory stability. No standalone GPU timer or GC trace.

A further eight-guest run with CDP Performance enabled measured 34.8/63.8/79.7 and 36.5/58/63 ms, heap 69.1/70.6 MB, 15544/15571 bytes/s at 9.39/9.40 Hz. Phase reception differed by 1 ms and touch took 270 ms. Across 8.965 seconds, desktop main tasks occupied 2.717 seconds including 1.695 script, 0.153 layout and 0.098 style recalculation. These aggregates cannot rule out individual long frames. The rendering and scheduling costs merit a controlled device trace before further tuning.

---

## Phase 2.2 | Discovery and startup

Windows headless Edge with SwiftShader allowed, backend unconfirmed. tools/pivot.mjs measured 80 frame intervals after 25 tiles. Times in ms, p99 is the maximum here. Desktop 980×600, touch emulation 390×844. Local data/pivot- files use repeat21, phase22 and repeat22 with false for desktop and true for touch.

|Run|Ready|Frame p50/95/99|Calls|Triangles|Tile p95|
|---|---:|---|---:|---:|---:|
|7b4b25a desktop|3053.1|16.8/20.2/27.2|99|478578|669.5|
|2.2 desktop|4378|16.7/20/31.9|99|480376|1009|
|2.2 repeat|5391.5|33.3/36.6/38.7|99|481038|1273.4|
|7b4b25a touch|2317.2|16.6/19/21.2|62|340175|425.3|
|2.2 touch|2963.8|16.7/18.5/31.1|62|342911|551|
|2.2 repeat|3721.4|33/36.8/48.6|59|342232|664.7|

Startup regressed in these samples. Both repeats also showed slower cadence. Initial baseline ready times were 3793/2509. A portrait startup probe received bootstrap at 602, first/last worker results at 2333/5156 and ready at 5246. Overlapping totals were queue 2345, fetch/read 703, decode 5, terrain 3, build 318, roads 294 and paint 52. During another ride the probe took 5518 with paint 493. Worker backlog and two in-flight tiles plus one scene commit per frame warrant further profiling. Solo skips room loading. No causal attribution from these runs. Raw JS bytes 827812 → 833871, dist 9474986 → 9483422. Asphalt 731.71 kB and fleet 1628.14 kB unchanged.

Two browsers on one host, desktop plus emulated touch, 120 samples. Before reducing remote mesh tessellation two guests measured 16.6/20.6/32.3 and eight measured 41.2/75.3/86.1. Afterward two measured 16.5/19.3/20.7 and eight 16.6/20.4/23.6. Six extra guests used scripted sockets. Host load uncontrolled. Phase 2.1 measured 21.2/31.5/35.7 at 800×530 with two. One observed cross-client motion delay was 125 ms.

Eight scripted sockets measured 9.31 Hz and 3517 received/330 sent bytes per second per player versus 9.35 Hz and 3554/322 previously. Two five-second windows including preview used 125 and 31 ms CPU with 81.85 and 77.03 MB RSS versus 47 ms and 74.56 MB. With 120 ms injected delay and 8/41 drops median delay reached 232 ms and sequence 35 arrived. Physical Wi-Fi performance remains unknown.

---

## Phase 2.1 | Review measurements

Same 80-frame tools/pivot.mjs procedure as f312c4b below. Headless Edge on Windows, hardware backend unconfirmed. Results are baseline / recovery21 / repeat21. The sample p99 is the slowest frame. Touch viewport is emulated.

|Metric|Desktop|Portrait|
|---|---|---|
|Ready ms|3280 / 3793 / 3053|1946 / 2509 / 2317|
|Frame p50 ms|16.5 / 16.4 / 16.8|16.7 / 16.4 / 16.6|
|Frame p95 ms|19.6 / 19.7 / 20.2|17.9 / 19.1 / 19.0|
|Frame p99 ms|26.1 / 25.4 / 27.2|19.4 / 22.2 / 21.2|
|Tile p95 ms|727 / 803 / 670|356 / 487 / 425|
|Calls|99 / 99 / 99|62 / 62 / 62|
|Triangles|478768 / 478500 / 478578|341217 / 341431 / 340175|
|Heap MB|60.7 / 62.2 / 72.0|64.8 / 61.4 / 71.9|

Geometry and texture counts stayed 97/27 and 73/18. Raw JS including worker and optional room module rose from 821796 to 827812 bytes. The additional meeting chunk is 3.50 kB and skipped in solo. Dist measured 9467745 to 9474986 bytes including refreshed credits. Fleet and asphalt remain 1628.14 and 731.71 kB.

Desktop readiness recovered in isolation. Portrait still took 371 ms longer on repeat. Tile latency moved in the same direction. Solo does not open a socket or instantiate remote models. No increase in initial GPU resource counts. More CPU substeps, tile scheduling and host variance need instrumented device tests to attribute the change. No improvement claimed. [Room metrics](MULTIPLAYER_PROTOTYPE.md) include two actual rendered clients and an eight-socket load test.

---

# Pivot measurements | Free roam

Windows, local Vite, headless Edge with --enable-unsafe-swiftshader. One fresh context per viewport. Run node tools/pivot.mjs final on port 5173. Before run used identical logic against 008e506. Time to rideTest ready includes navigation and polling, with local OS/Vite caches uncontrolled. Hold W for 80 requestAnimationFrame samples on the starting bicycle in eye view. Nearest-rank p99 is the maximum here. End-of-run snapshots include variable traffic. Touch viewport uses the desktop engine.

|Metric|980x600 before / final|390x844 before / final|
|---|---|---|
|Ready ms|3742 / 3280|1887 / 1946|
|Frame p50 p95 p99 ms|16.6 18.2 22.2 / 16.5 19.6 26.1|16.7 18.0 19.6 / 16.7 17.9 19.4|
|Calls|99 / 99|62 / 62|
|Triangles|477350 / 478768|340829 / 341217|
|JS heap MB, approximate|69.9 / 60.7|61.5 / 64.8|
|Geometries and textures|97 and 27 / 97 and 27|73 and 18 / 73 and 18|
|Tile p95 ms|830 / 727|336 / 356|

Eager previews added 20 GPU geometries at startup and portrait readiness reached 2157 ms. Deferring construction restored initial counts. Desktop tail increased 3.9 ms with unchanged draw count. One sample cannot isolate scheduling, GC and traffic variation. Activity regression while other work ran saw tile p95 up to 2909 ms. Streaming latency remains material. No sustained performance or physical-device claim.

Touch motorcycle chase over 100 more frames recorded 16.6 / 19.9 / 22.2 ms, 59 calls and 365522 triangles. No equivalent pre-pivot mode. Raw production JavaScript including worker grew 812580 to 821796 bytes. Dist grew 9457231 to 9467745 bytes including updated credits. Asphalt and fleet remain 731.71 and 1628.14 kB. Six direct npm packages remain. Three development lab pages retired, zero in either production build.

---

## Pre-pivot reference | Historical context only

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

## Phase 2.2 comparison against 4cd87d9

Fixed camera and sun, 72 degree field of view, 1280 x 800. Values run from baseline to candidate. Triangle counts use the baseline with instrumentation enabled.

| View | Draws | Triangles | Geometries | Textures |
|---|---|---|---|---|
| KG 2 spawn | 85 to 92 | 580546 to 475758 | 89 to 90 | 25 to 26 |
| Bend | 80 to 87 | 529560 to 421888 | 91 to 92 | 25 to 26 |
| Ridge | 82 to 90 | 522648 to 460174 | 95 to 96 | 23 to 24 |

Spawn triangle count fell 18%. The extra surface and vegetation detail cost seven to eight draws per view. The asphalt adds 731707 bytes before transfer compression. Spawn geography increased from 252536 to 252940 bytes.

Desktop and portrait smoke test callback rates went from 60.11 and 60.08 Hz to 58.43 and 60.06 Hz. A repeat during the long ride gave 58.11 and 60.07 Hz. Initial 25-job tile p95 increased from 601 to 799 ms, reaching 1205 ms in the concurrent rerun. These are single samples including worker startup, sensitive to machine load. Through ridge, total tile jobs went from 38 to 36 with six cache hits. The 11 follow-up jobs required five source reads. The existing two-ring loader remains in place.

Headless Edge regression rerun during endurance testing

- Ten forced transitions, five returns. Geometry counts were 87, 88, 88, 88, 88 with 19 textures each. The subsequent keyboard test traveled 46.58 m with 16.8 ms p95 over 360 frames.
- Avenue test finished 1109.58 m across seven tile centres in 107.08 s, 6348 frames, 16.8 ms p95.
- Injected HTTP 503 followed by incomplete JSON. Movement stayed blocked through both failures. Attempt three restored motion, 25 tiles and zero pending retries. The diagnostics toggle passed.
- Frame callbacks and renderer object counts cannot establish physical GPU throughput or exclude all memory leaks. See [acceptance](ACCEPTANCE.md) for device checks and endurance results.

## Phase 3 | Local Edge regression

Compared with 801e0a2, spawn changed from 92 to 96 draws, 475758 to 475894 triangles, 90 to 94 geometries and stayed at 26 textures. Five return samples each showed 94 geometries and 20 textures. Initial tile p95 in this sample was 1329 ms versus 799 ms in the earlier comparison and 1205 ms during its concurrent rerun. Startup timing varies with load. This sample warrants further profiling.

The browser ride crossed seven centres over 1109.55 m in 107.90 seconds with 6308 frames and 16.8 ms p95. Smoke cadence was 60.07 Hz desktop and 60.17 Hz portrait. These callback rates do not establish physical device performance. The final map label and cockpit angle adjustments followed the long avenue sample. The 15-minute endurance result above belongs to Phase 2.2.

Production JS changed from 24.93 to 37.42 kB for the application and from 496.25 to 546.01 kB for Three.js. Vite warns about the latter exceeding 500 kB. GLTFLoader adds a lazy 43.88 kB chunk. No new world payloads. Local tests covered overview and shared-destination 503 recovery, malformed riding tile recovery, pause, reset, search, sharing, reduced motion, quality selection, free-look and opt-in audio state. Physical speaker quality, fullscreen behavior across browsers and real GLB placement remain unverified.

## Phase 4 | Central Kigali scaling validation

### Budgets for review

Engineering targets for this first expansion, subject to physical device measurements. Averages can hide stutters. Record long intervals as well as p95.

| Resource | Review threshold |
|---|---|
| Frame interval | 16.7 ms mean desktop, 33.3 ms mean mobile. Flag p95 above 20 or 40 ms respectively and individual stalls above 100 ms |
| CPU | Main thread task time below 10 ms per callback desktop or 20 ms mobile on a warm route |
| GPU workload | 120 draws, 600000 submitted triangles, 300 geometries and 50 textures at the reference views |
| Memory | 128 MiB main-thread JS heap, 25 loaded tiles, 50 parsed worker entries, two outstanding jobs |
| Network | Below 350 KiB uncompressed geographic payloads at spawn, below 1 MiB for the repeated crossing after warmup |
| Latency | Warm tile-job p95 below 500 ms and initial tile-job p95 below 1500 ms on loopback |

### Phase 3 comparison

| Headless Edge sample | Phase 3 | Phase 4 |
|---|---:|---:|
| Spawn draws / triangles | 96 / 475894 | 96 / 475894 |
| Spawn geometries / textures | 94 / 26 | 94 / 26 |
| Initial geography, uncompressed bytes | 252940 | 290039 |
| Application JS, kB | 37.42 | 39.61 |
| Three.js chunk, kB | 546.01 | 546.01 |
| Seven-centre KG 2 ride, metres | 1109.55 | 1109.74 |
| Route p95 interval, ms | 16.8 | 16.9 |

The final regression ran alongside the endurance sessions. Desktop and portrait smoke callbacks were 60.12 and 60.11 Hz. The six-second movement sample under concurrent load rose to 33.4 ms p95. Initial p95 varied from 1070 to 1815 ms and sometimes exceeded budget. Repeated forced moves returned to 96 geometries and 20 textures on each of five returns. Increasing the parsed source cache from 36 to 50 entries improved reuse from 51/266 to 219/266 jobs on this alternating destination test. Rendering remained limited to 25 loaded tiles. Cache hits avoid source reads but still require mesh assembly.

The 156-centre sweep used a 640 by 400 headless browser. All centres settled with no failed tiles. The p95 and maximum settle times were 2292 and 3280 ms, including multiple jobs, browser polling and two animation callbacks. Peaks were 95 draws, 429865 triangles, 233 geometries, 23 textures and 36214352 JS heap bytes. This test visits tile centres directly. Many are off-road and this is not a traversal test. The separate road rides use keyboard input after initial positioning.

Production preview verified all built geography against source bytes and rode from a Convention Centre launch. The 27 startup resources contain 290039 bytes before compression. The page resource timing counter excludes some worker traffic. Use the response counter in the profiled ride for local geography size. No WAN or phone throughput is inferred.

### Tile encoding experiment

Same records, per-tile gzip level 6 and lossless MessagePack round trip, bytes summed before HTTP headers. The first sample includes historical background tiles.

| Dataset | JSON | MessagePack | gzip JSON | gzip MessagePack |
|---|---:|---:|---:|---:|
| Pilot 78 files | 333153 | 338173 | 121610 | 135439 |
| Additional 120 files | 1678041 | 1615973 | 567643 | 582718 |

Compressed JSON won both comparisons. Retain independently cacheable JSON with host compression where enabled. This test does not evaluate quantized schemas or archive range requests.

### Continuous KN 5 Road endurance

Two independent 1801-second sessions followed the same mapped carriageway from X 491.78 toward X 857.30, crossing the original pilot boundary repeatedly. One initial placement was followed solely by simulated steering, pedaling and braking, including slow U-turns. Sessions overlapped each other and portions of the regression suite. Each used headless Edge at 640 by 400 with software fallback permitted. Tile transitions count centre changes including both the pilot and new region. The route repeats a connection and does not traverse all neighbourhoods.

| Measurement | Initial cache | Final profiled build |
|---|---:|---:|
| Duration, seconds | 1801.015 | 1801.008 |
| Distance, m | 11207.79 | 11205.12 |
| Turns / centre changes | 27 / 57 | 27 / 57 |
| Minimum speed after startup, m/s | 1.028 | 1.010 |
| Callbacks per second | 59.34 | 59.35 |
| Median / highest 30-second interval p95, ms | 16.8 / 17.0 | 16.8 / 17.0 |
| Maximum frame interval, ms | 199.9 | 200.2 |
| Sampled peak draws / triangles | 108 / 249571 | 108 / 249254 |
| Sampled peak geometries / textures | 228 / 38 | 229 / 38 |
| Tile jobs / cache hits / errors | 801 / 745 / 0 | 801 / 746 / 0 |
| Final rolling tile p95, ms | 222.1 | 187.9 |

The final run observed 57 geography responses totalling 600443 content-length bytes. CDP main-thread task time averaged 6.47 ms per callback after the first sample. This excludes worker CPU and GPU time. The main-thread JS heap ranged from 9.61 to 36.38 MB. Median usage in the first and last ten samples was 15.71 and 32.54 MB. It dropped to 10.3 MB at minute 29. The samples show collection cycles and do not rule out slow retention. The first run used browser performance.memory with a different scope. Do not compare heap totals between runs. Renderer counts are object counts, not VRAM.

After both runs exited, the isolated six-second movement test measured 17.0 ms p95 over 350 frames, with 1539.8 ms initial tile p95. Cold loading sometimes exceeds budget even in isolation. Isolated long frames remain visible in the endurance data. Profile tile assembly, shader compilation and GC on real desktop and mobile hardware before increasing coverage. The Three.js chunk still triggers Vite's 500 kB warning. See README.md for physical test directions and commands. Raw logs remain local. Recompute summaries with py tools/report_city.py.

## Phase 4.6 | Initial profiling

Local headless Edge at 980 by 600. Run node tools/profile46.mjs followed by a label on the development server. The test includes startup, six forced relocations and a keyboard ride. CDP recorded major and minor collection events. Worker timings isolate generation and painting. Instrumented WebGL calls measure synchronous submission cost and can miss later driver stalls. They do not measure GPU execution. Long tasks use PerformanceObserver. One run per condition is indicative only.

| Measurement | 44e1f60 with timing hooks | Stabilized 9.75 km2 | Northern 21.25 km2 before packing |
|---|---:|---:|---:|
| Cold navigation to ready, ms | 3511 | 2576 | 2647 |
| Initial tile-job p95, ms | 921 | 734 | 732 |
| Whole test frame p95 / p99, ms | 66.8 / 166.8 | 49.8 / 83.5 | 49.9 / 116.5 |
| Long tasks / longest ms | 8 / 852 | 4 / 706 | 5 / 701 |
| Main assembly p95 / p99, ms | 9.9 / 25.6 | 5.7 / 13.1 | 8.8 / 11.9 |
| Worker generation p95 / p99, ms | 133.5 / 226.2 | 81.5 / 111.2 | 89.5 / 120.4 |
| Worker paint p95 / p99, ms | 1.9 / 3.2 | 1.3 / 2.4 | 1.7 / 4.1 |
| Buffer submission p99, ms | 2.6 | 1.7 | 1.3 |
| Texture submission p99, ms | 19.9 | 17.8 | 16.7 |
| GC event p99, ms | 14.69 | 11.55 | 9.89 |

After initial readiness, the stabilized stress run still reached 149.8 ms during relocations. No single cause for every earlier 200 ms pause was established. Worker throughput, upload bursts, collection and initial shader work remain separate risks.

The northern production sample fell from 380744 uncompressed geography bytes to 285788 file bytes with a 72928-byte lossless bootstrap. The sweep settled all 340 centres. Peak sampled calls, triangles, geometries and textures were 96, 504136, 100 and 23. Peak main heap was 36.87 MB. The slowest settle was 2734 ms. Five repeated warm returns stayed at 88 geometries and 20 textures. Concurrent startup tile p95 reached 1733 ms. The new KG 2 access check passed at 998.83 m and 16.9 ms p95, beyond the unchanged 430.87 m benchmark. KG 5 video playback decoded 1374 frames at 1280 by 720 over 71.945 seconds.

Northern endurance on KG 5 Avenue completed 901 active seconds and 5872.64 m across 36 tile changes, 12 turns and zero tile errors. The 30-second window median p95/p99 was 16.8/16.9 ms, worst window 24.7/33.4 ms. Peak samples were 90 calls, 346961 triangles, 173 geometries, 39 textures and 27.26 MB CDP JS heap. Final rolling tile p95 was 481.9 ms. The test reported two browser long tasks. Browser and independent Node timers both paused for a total of 1574.4 seconds. Those gaps are excluded from active time. The highest retained frame interval, 2677 ms, was in the following reporting window. Its cause is unresolved. This result is interrupted. An earlier run completed 23 minutes and 9.10 km before losing its development connection. It was not joined to the 901-second sample.

### Remera recovery

The saved uninterrupted 901 s test covered 6347.64 m with 32 tile transitions, zero tile errors and 55 long tasks. Median window frame p95/p99 was 17/33.2 ms. The 400-centre sweep peaked at 504136 triangles and 100 geometries. Production preview revalidation passed with 300407 startup geography bytes. The original warm circuit recorded tile p95 696.2 ms. The fresh pre-optimization repeat measured 485.2 ms p95 and 627.6 ms p99 with 136/136 source hits. Frame p99 was 118.2 ms. Both runs used tools/profile46.mjs in east mode. A single sub-budget result is insufficient to authorize coverage.

### Phase 4.7 | Controlled Remera circuit

Use npm.cmd run dev on loopback port 5173. Run node tools/profile46.mjs eastOpt1, then eastOpt2 and eastOpt3 separately. The deep baseline was measured before optimization. Run node tools/bake47.mjs before the experimental eastBaked profile. Headless Edge with SwiftShader allowed, 980 by 600, same stops, 400 ms dwell, two repeat circuits and 5.5 seconds pedaling. No CPU throttling. Fresh browser for each run. This is a local browser benchmark. Hardware GPU completion and physical phone performance are unverified.

Each cell with three values gives nearest-rank p50 / p95 / p99 in ms. Cold includes startup and the first circuit, 118 jobs. Spawn p95 isolates startup. Warm includes 136 jobs with 136 parsed-source hits in every run. Tile time runs from dispatch through installation, excluding time waiting in the wanted list. Frame intervals use requestAnimationFrame. Stalls count warm intervals over 100 ms.

| Run | Spawn p95 | Cold tiles | Cold frames | Warm tiles | Warm frames | Stalls |
|---|---:|---|---|---|---|---:|
| Deep baseline | 2180 | 133/938/2180 | 33/134/267 | 167/742/819 | 33/100/217 | 34 |
| Offline prototype | 2230 | 109/661/2230 | 17/133/366 | 97/262/332 | 17/50/133 | 23 |
| Optimized 1 | 1289 | 87/377/1289 | 17/100/233 | 62/271/313 | 17/67/167 | 19 |
| Optimized 2 | 1240 | 86/311/1239 | 17/100/283 | 61/268/332 | 17/67/167 | 20 |
| Optimized 3 | 879 | 74/327/879 | 17/83/250 | 40/157/181 | 17/33/83 | 5 |

Warm p95 in milliseconds, per stage. Quantiles are independent and cannot be added.

| Stage | Deep | Offline | Optimized 1 |
|---|---:|---:|---:|
| Worker queue | 358.7 | 21.8 | 6.3 |
| Worker terrain | 0.1 | 0.1 | 0.1 |
| Buildings | 53.2 | 0 | 4.9 |
| Road markings | 54 | 0 | 0 |
| Frontages | 233 | 0 | 0 |
| Array creation and normals | 55.2 | 0 | 1.9 |
| Worker including mesh retrieval or copies | 381.1 | 85.3 | 11.5 |
| Surface painting | 3.7 | 3.9 | 2.3 |
| Post to main delivery | 21 | 18.5 | 31.8 |
| Frame wait | 237.6 | 212.4 | 244.3 |
| Main terrain and landmark update | 0.2 | 0.2 | 0.2 |
| Buffer wrapping | 0.3 | 0.2 | 0.2 |
| Surface creation | 1 | 0.6 | 0.6 |
| Vegetation | 14.9 | 8.3 | 8 |
| Index and swap | 1.4 | 0.8 | 0.9 |
| Nonzero GL buffer calls | 1.1 | 1.2 | 1.3 |
| Nonzero GL texture calls | 0.5 | 0.5 | 0.4 |
| CDP GC events across whole run | 18.09 | 12.26 | 10.37 |

Source decode p95 was zero warm and 0.7/0.5/0.3 ms cold respectively. Cold frontage p95 fell from 271.7 to 50.3 ms. Each optimized run reused 121 of 136 meshes. Coarse/detail warm worker p95 was 2.1/58 ms in run 1. Cached stages record zero. GL timings measure CPU submission only. Buffer calls reached 77.5 ms in run 1. Frame wait and cold worker contention remain significant. Warm long tasks numbered 6/2/6/5/1 in table order.

The 42-tile source occupied 217883 gzip bytes. Both mesh variants totaled 224681380 raw, 32983743 gzip level 1 and an estimated 21648647 with quantization. Source data is still needed. End main JS heap was 23.3/23.0/23.3 MB for deep, offline and optimized 1. Corresponding CDP backing storage was 75.9/101.9/101.8 MB. The worker separately accounted up to 98.81 MB of retained mesh data. These snapshots exclude total GPU and process memory. Prefer runtime reuse to shipping either mesh pack.

Run node tools/views.mjs after47 and open /tools/compare47.html with the saved before47 images. Run node tools/pixels47.mjs for a decoded RGB check. Spawn and bend matched exactly. Ridge changed 227 pixels with mean channel error 0.00019 on a 255 scale. Remera changed 42605 pixels with mean error 0.0472. Offline Remera error was 0.0467. These are sampled views only.

For physical validation use a production preview on a trusted LAN, record browser, GPU, viewport, pixel ratio, power mode and graphics preset. Start with a fresh browser profile, repeat warm, move quickly across the overview, switch between Kigali Heights, Amahoro and BK Arena, land, then cycle KG 2 and both expansion routes. Check desktop keyboard, phone touch, rotation, pause, free look and audio. Use browser performance traces and diagnostics for stalls, uploads and memory after returns. Interrupt the network during selection, restore it and confirm landing recovers. Record sustained frame intervals and thermal throttling over 30 minutes on each device.

### Phase 4.7 | Regression and endurance at 290a106

The production build passed with the existing Three.js chunk warning. Run node tools/validate46.mjs east with Vite running. All 400 centres settled. Peak calls, triangles, geometries and textures were 96, 504136, 100 and 23. Rolling tile p95 across centres had a 95th percentile of 264.3 ms and a maximum of 1136.6 ms. Five repeated returns held at 88 geometries and 20 textures. The KG 2 ride reached its mapped access limit after 998.40 m. Aerial exploration, rapid selection, landing, gameplay, desktop and mobile browser checks, malformed data and HTTP 503 recovery passed. Production startup geography totaled 300407 bytes.

Run node tools/corridor.mjs --route=north --profile --phase47 and the same command with --route=east in separate terminals. Two concurrent 640 by 400 Edge instances ran for 1801 active seconds each without suspension or tile errors. The following triples are medians of 30-second window p50/p95/p99 in ms. Tile values omit empty windows. Frame medians exclude the final one-second tail. Peaks include the tail.

| Route | Distance | Crossings | Frame intervals | Tile times | Final rolling tile p95 | Frames over 100 ms | Worst frame |
|---|---:|---:|---|---|---:|---:|---:|
| KG 5 | 11826 m | 73 | 16.7/16.9/17.3 | 87.9/251.8/268.6 | 262.2 | 23 | 150.2 |
| KG 11 | 12725 m | 65 | 16.7/16.9/17.35 | 90.7/316.1/326.9 | 308.6 | 12 | 133.3 |

Northern and eastern peak rolling tile p95 reached 467.9 and 976.4 ms. Peak sampled calls were 100/97, triangles 389519/503746, geometries 173/169 and textures 41/41. Active tiles stayed within 25. CDP main heap varied around 11-36 MB and 12-38 MB with repeated declines. The final CDP readings were about 33 and 16 MB. The browser performance.memory estimates printed separately were 88 and 93 MB. These counters have different scopes. Samples show no continuous growth in main heap, but do not prove stability of total process or GPU bytes. Full local logs are data/northprofile47.jsonl and data/eastprofile47.jsonl.

The cold spawn, sweep outliers and destination-switching p99 fail the scaling gate. Keep Downtown paused. Profile first-frame shader and buffer submissions on physical devices and split expensive uploads before another coverage decision.

## Phase 4.8 | Startup and destination switching

Run npm.cmd run dev on port 5173. From another shell run the following individually, with no competing browser tests. Use a fresh label to preserve previous traces. The report script expects the four archived labels. For a new baseline use the 4.8 profiling script with the 8ed2acb runtime. Raw JSON and captures remain local in data/.

```powershell
npm.cmd run build
node tools/check48.mjs
node tools/profile46.mjs east48Before
node tools/profile46.mjs east48A
node tools/profile46.mjs east48B
node tools/profile46.mjs east48C
py tools/report48.py
node tools/start48.mjs
node tools/views.mjs after48
node tools/explore.mjs 48
node tools/demo.mjs phase48-
node tools/validate46.mjs east
```

The first profile above belongs on the baseline runtime only. Use the candidate for A through C. For a matched baseline street capture run node tools/views.mjs before48 on the baseline. The new measurements use the original development route at 980 by 600 in fresh headless Edge instances. WebGL reported Intel Iris Xe via ANGLE D3D11. SwiftShader was allowed. Browser network cache starts fresh. OS, driver and Vite caches are uncontrolled. Traces use local loopback and include profiling overhead. No device certification follows from these runs.

Each triple is p50/p95/p99 in ms using nearest rank. The first 118 jobs include startup and the first Remera circuit. The two warm circuits retain 136 jobs. Frames include the same final 5.5 seconds of riding. Last two columns count frame intervals above the indicated milliseconds. Startup p95 is the existing isolated spawn measure. Controls is the first animation callback observing the test API. Visible proxy is the next animation callback after the first WebGL draw, which may include a shadow pass. Neither measures actual display presentation. Ready means all requested detail levels matched, with no pending tile job. Queue and message delivery maxima cover the cold segment. Shader calls are CPU times for compile, link and parameter queries. They cannot establish GPU completion time.

| Run | Segment | Tile ms | Frame ms | >50 | >100 |
|---|---|---|---|---|---|
| Before | cold | 70.0/235.9/815.1 | 16.7/66.6/199.9 | 29 | 7 |
| Before | warm | 43.7/176.9/216.4 | 16.7/33.3/99.9 | 23 | 6 |
| A | cold | 64.1/269.9/551.4 | 16.7/66.6/166.5 | 27 | 6 |
| A | warm | 46.9/178.5/214.5 | 16.7/49.7/99.6 | 30 | 6 |
| B | cold | 86.5/353.6/815.7 | 16.7/83.2/166.7 | 41 | 10 |
| B | warm | 57.2/236.1/271.2 | 16.7/50.0/133.6 | 38 | 13 |
| C | cold | 88.7/416.6/886.4 | 16.7/83.3/166.5 | 40 | 11 |
| C | warm | 51.0/220.7/243.4 | 16.7/50.4/133.2 | 40 | 12 |

| Run | Controls | Visible proxy | Ready | Spawn p95 | Max queue | Max delivery | Max shader call |
|---|---|---|---|---|---|---|---|
| Before | 473 | 749 | 2804 | 815 | 340 | 703 | 1.5 |
| A | 503 | 756 | 2374 | 551 | 233 | 410 | 0.8 |
| B | 810 | 1182 | 3500 | 816 | 345 | 655 | 1.4 |
| C | 882 | 1321 | 3639 | 887 | 388 | 697 | 2.5 |

| Run | CDP bytes | Heap MB | Mesh cache MB | Mesh p95 MB | Geometries | Textures | Calls | Triangles |
|---|---|---|---|---|---|---|---|---|
| Before | 3000512 | 20.8 | 100.2 | 6.59 | 86 | 21 | 90 | 407906 |
| A | 3004490 | 22.5 | 100.0 | 4.99 | 86 | 21 | 90 | 407906 |
| B | 3004490 | 11.1 | 100.0 | 4.99 | 86 | 21 | 90 | 407906 |
| C | 3004490 | 23.4 | 100.0 | 4.99 | 86 | 21 | 90 | 407906 |


CDP bytes sum Network.loadingFinished on the page session, including development resources. Worker fetches may be missing. Main heap and renderer counts are endpoint samples. Mesh cache MB is the peak accounted across both segments, including metadata estimates. Warm-only peak fell from 98.81 MB to 82.35 MB. Cold cache pressure still took the overall peak to 100 MB. The cache held up to 64 variants and 50 parsed sources. Total worker heap, native memory and GPU bytes were not measured. GPU counters include committed Three.js resources only.

In a separate normal welcome flow, rotation inputs were invoked at 635/650/571 ms, the ride button enabled at 3416/3252/2874 ms, and riding began at 6115/5864/5473 ms including descent. These are three runs in order, not percentiles. The controls timing measures handler dispatch. A separate before measurement of these welcome actions was unavailable.

Warm p95 met 250 ms in all three runs. Isolated spawn p95 missed 500 ms every time. The warm switching segment missed 33.3 ms frame p99. The sample shows a repeatable byte saving and no consistent end-to-end latency win. Startup queue and main delivery delays still overlap large frames. Do not infer driver or shader causality from these CPU measurements.

For physical testing build locally, run npm.cmd exec -- vite preview --host 0.0.0.0 on a trusted private LAN and open the displayed address on a desktop and a mid-range phone. Record hardware, browser, DPR, quality, network and power state. Test fresh and cached starts three times each. Record a performance trace through rapid Kigali Heights, stadium and arena selections, rotate and zoom, land and ride KG 2. Test keyboard and touch steering, portrait and landscape, free look, audio, reduced motion, recovery after network loss and pause/resume. Repeat the same route for 30 minutes and compare heap lows and GPU counters after each return. Check frame p99 and >100 ms stalls separately from averages. Stop the local preview after testing.

The validation rerun swept 400 centres. The 95th percentile and maximum of the rolling tile p95 samples were 173.7 and 546.4 ms. Centre settle times were 482 and 601 ms at p95 and maximum. Peaks reached 96 calls, 504136 triangles, 100 geometries, 23 textures and 37.47 MB main heap. Production preview loaded 300407 geography bytes. The browser suite used the working HTML with the checkbox ID restored. The benchmark profiles used the earlier shell. No attribution, geography or asset files changed.

## Phase 5 | City activity

Before activity on 33d9b26 with the owner shell, node tools/profile46.mjs east50 recorded 668 ms spawn p95, 176.8 ms warm and 116.4 ms frame p99. The matched stationary pilot and subsequent comparisons are in docs/reports. The earlier performance failures remain unresolved.

### Phase 5 comparison and reproduction

Use the same local Edge installation, Vite on port 5173, unthrottled GPU and separate runs. The saved off/on comparison uses activity=off and the Normal default. Development-only test visits reset activity and then repopulate it. The switching tests include the five-second riding tail and differ from a continuous ride. These numbers preserve the earlier unresolved failures.

| Run | Spawn p95 ms | Warm tile p50/95/99 ms | Warm frame p50/95/99 ms | Frames over 50/100 ms | End calls | End triangles | Main heap MB |
|---|---:|---|---|---|---:|---:|---:|
| 33d9b26 baseline | 668 | 40.1/176.8/201.8 | 16.7/33.4/116.4 | 30/8 | 90 | 407906 | 31.30 |
| 5.5 Off | 822 | 54/257.4/294.5 | 16.7/50.2/166.5 | 42/16 | 90 | 410984 | 11.52 |
| 5.5 Normal | 940 | 57.8/262.1/286.9 | 16.7/66.6/149.8 | 44/15 | 92 | 415356 | 32.15 |

Normal carried 12 vehicles, 17 walkers and five parked cars at the endpoint. CPU timings in the subphase reports cover simulation and instance changes. They exclude GPU completion, initial graph construction, Web Audio and browser scheduling. Main heap includes the loaded activity graph, transient work and GC variation. It excludes full process and GPU memory. The compressed sidecar adds 125631 bytes on enabled rides. The measured switching p95 frame cost was higher with activity. The stationary and switching results do not establish a universal slowdown or speedup. Stationary entity counts exclude parking. Never compare the eight-second settled intervals directly to startup.

Run npm.cmd run build and start npm.cmd run dev. Use the following in another terminal. Keep saved artifacts under data/ and choose fresh labels if preserving earlier evidence.

    node tools/validate5.mjs 55
    node tools/profile46.mjs east55Off
    node tools/profile46.mjs east55On
    node tools/explore.mjs 55
    node tools/evidence5.mjs
    node tools/crossing5.mjs

For endurance run each command in a separate terminal, then run the report.

    node tools/corridor.mjs --route=north --profile --phase5
    node tools/corridor.mjs --route=east --profile --phase5
    py tools/report5.py

Physical review still required. Use the private LAN production preview instructions in 4.8. Compare Off, Light and Normal with the same start, resolution, graphics setting, route and duration. Record the browser, hardware, thermal state and refresh rate. On desktop ride KG 2 using keys and free look. On a phone use portrait and landscape touch steering and check pause menu scrolling. Enable sound by gesture, check mute, volume, pause and background silence. Check approaching traffic, an intersection, KN 5 bus stop, sidewalks and crossings, return to overview and switch quickly between the stadium and Convention Centre. Repeat in economy mode. Record stalls, missed controls and heap trends after 30 minutes. No physical device claims follow from headless Edge.

### Integrated endurance

Two concurrent, isolated 640 by 400 Edge contexts on the same host used the existing KG 5 and KG 11 routes, with Normal activity and adaptive narrow-viewport caps. Neither run reported suspended time. Each triple is the median of 60 window p50/p95/p99 values in ms. Tile windows without new jobs are omitted. Tail samples count toward totals and peaks.

| Route | Seconds | Metres | Changes | Frames | Frame ms | Tile ms | Activity CPU p95 median / peak | >50 / >100 | Final / peak rolling tile p95 |
|---|---:|---:|---:|---:|---|---|---|---|---|
| North | 1801.00 | 11712.05 | 72 | 103450 | 17.8/18.4/18.7 | 55.45/213/216.4 | 1.5/2.2 | 125/9 | 227.5/274.9 |
| East | 1801.01 | 12698.84 | 65 | 103425 | 17.7/18.4/18.7 | 72.7/247.9/270.65 | 1.7/2.3 | 131/5 | 311.2/581.5 |

No tile errors. Sampled peaks north/east were 8/8 moving vehicles, 8/13 walkers, 2/6 parked vehicles, 92/99 calls, 386827/528508 triangles, 175/170 geometries and 40/40 textures. CDP main JS heap peaked at 45.47/45.85 MB. Ten-minute heap lows in MB were 18.97, 24.07, 18.32 north and 18.45, 21.71, 18.60 east. This shows recurring decreases in the measured heap. It does not establish total system stability. Browser long tasks numbered three and two.

Maximum intervals were 907.3 and 907.2 ms. Both rides had spikes over 180 ms in the same windows ending at 210, 720, 1290 and 1770 s. A shared cause is possible but unproven. These outliers remain in the measurements. No matched half-hour Off run was made. Compare short paired runs separately. The corresponding Phase 4.7 endurance window medians had lower p95 at 16.9 ms but different machine conditions. No pedestrian crossing completed on those two Phase 5 routes. The separate crossing5 browser run observed one near (1990, -176).

## Phase 6 integrated measurements

Edge loopback development harness at 640 by 400, automated steering and default city activity. Run node tools/corridor.mjs --route=north --profile --phase6 --solo first. Then run north and east in separate terminals with the same flags omitting --solo. Preserve previous JSONL and .memory files under separate names before repeating. Run py tools/report5.py 6 and py tools/contention.py. Median percentiles below summarize complete 30-second windows, not pooled frames.

|Run|Active seconds|km / transitions|Frame p50 / p95 / p99 ms|Frames over 100 ms|Max ms|Summed working set MB|
|---|---|---|---|---|---|---|
|Solo north|421|2.81 / 17|17.25 / 18.05 / 18.65|1|873|943-991|
|North|1801|11.77 / 73|16.7 / 16.8 / 17.25|10|891|847-1098|
|East|1801|12.70 / 65|16.7 / 16.8 / 17.7|10|891|808-1200|

No tile errors. North/east median tile p95 179/234 ms, peak rolling tile p95 448/742 ms. Worst full-window frame p99 24/35.3 ms. East missed both budgets. Activity median CPU p95 1.0/1.1 ms. Peaked at 104/101 calls, 394915/510940 triangles, 178/173 geometries and 42/41 textures. CDP JS heap ten-minute lows 20/19/19 and 19/25/18 MB. Windows working sets sampled every two minutes from browser process IDs can double count shared pages. No sustained rise evident. Dedicated GPU bytes, driver allocations and per-texture residency remain unknown. The endurance harness recorded 749/707 pedestrian connections and zero crossings. Crossing logic has synthetic coverage.

Six north stalls overlapped east stalls. No captured long tasks or browser timer gaps above 145 ms overlapped those recorded frame stalls. A separate shared 21.55 s gap matched the Node heartbeat interruption. Both runs continued until 1801 active seconds excluding this gap. The harness awaits 700 ms to corroborate suspension, so the immediately following 749 ms sample in both traces is confounded and retained. Several coincident spikes predate that check. A solo 873 ms spike shows a second ride is unnecessary. Results are consistent with shared rendering or scheduling interruptions. Root cause remains unresolved. Use OS scheduling and GPU presentation traces on physical hardware.

At 980 by 600 with Normal activity the short stationary p99 changed from 19.3 to 18.1 ms, calls 97 to 99 and tile p95 including startup 623 to 735.7 ms. Variance is high. The separate east switching profile in 6.4 measured cold p95 560 ms, warm p95 147.4 ms and frame p99 83.3 ms. These failures and the prior 907 ms stall remain release blockers.

## Phase 6.7 acceptance

Isolated East trace in headless Edge using node tools/profile46.mjs with labels east670, east671 and east672 in that order. Same development harness and route. All 136 warm requests reused cached sources per run.

|Run|Cold tile p95 ms|Warm tile p95 ms|Switch frame p50/p95/p99 ms|Maximum ms|
|---|---|---|---|---|
|325b223|945|253.3|16.7/66.5/166.5|216.5|
|Discarded paired distant installs and shadow filtering|1207|291.8|16.7/83.2/166.5|283.1|
|Final code|829|245.9|16.7/66.5/133.3|199.9|

No engine improvement claimed. Reverted the experiment. Final frame wait p95 236 ms, assembly 7 ms, worker 7.9 ms, GC 10 ms. Cold and switching gates fail including relative to the historical 83.3 ms switching result. Preceding quarter-second waits reflect delivery over frames. Collect driver presentation and CPU traces before changing budgets.

Separate static archive run at 980 by 640. First sampled ready check at 3639 ms RC1 and 3854 ms RC2. Maximum cold frame 866 and 883 ms respectively. These single runs include automation waits, with extra compact interactions between RC2 selections. No statistical speedup claim.

Node tools/stalls67.mjs used identical RC2 runtime bytes before final notice packaging. First one, then two fresh Edge instances, 640 by 400. Each pedalled 3.5 s then observed 120 s at street level with activity. Retained every interval. Solo p99/max 16.9/17.4 ms, paired 17/33.5 and 17/17.6 ms. No observed main-thread long tasks, timer gaps over 145 ms or stalls over 100 ms. Four Windows process samples using browser-reported PIDs. Summed working sets 1058/922/923/933 MB solo and 2136/1934/1843/1879 MB paired. Shared GPU counters 265/261/261/253 MB and 532/524/507/507 MB. Dedicated counters zero. Shared pages may be counted twice. Short samples cannot establish long-term stability or discrete GPU residency.

Prior 873 ms isolated stall and synchronized 891 ms stalls remain open. The 21.55 s interruption also affected Node, consistent with a wider pause. No power event trace confirms OS suspension. The previous active-time calculation omitted it and retained a 749 ms recovery frame affected by a 700 ms harness wait. No new long moving endurance run. Neither application nor scheduler nor driver is exonerated.

## Phase 6.8 | Local diagnostic protocol

See [recorded results](PRIVATE_BETA_RESULTS.md). No change to rendering budgets or physics. The optional collector holds at most 3600 frame samples and 3600 riding CPU samples. Percentiles use the latest window. Counts and maxima span the current navigation, including background interruptions between callbacks. Hidden transitions are counted separately. Peaks are sampled every 500 ms. Tile p95 uses the existing runtime buffer. Script, rejection, context loss and graph retry counters omit messages and stacks. The previous ready time is one sessionStorage number. A reload does not guarantee a fully warm cache. Use a fresh tab and annotate screen locks, task switches, device heat and network changes.

## 6.9 | Remera visual cost

Headless local Windows Edge via Playwright, SwiftShader permitted, GPU backend unverified. Vite dev server, fresh contexts, 1280 x 768, same fixed poses, daylight, 72 degree vertical FOV. After readiness and 2.3 s settling, sample requestAnimationFrame for 8 s at street, 1.6 s elsewhere. Each cell is before then after. Counters are end snapshots with live traffic. Short runs cannot measure sustained performance.

|Pose|Frame p50/p95/p99 ms|Activity CPU p95 ms|Calls|Triangles|Geometries / textures|
|---|---|---|---|---|---|
|Arena street|16.7/16.8/16.9 to 16.7/16.8/17|1.5 to 1.5|65 to 82|138103 to 256197|69/17 to 82/22|
|KG 17|16.7/16.8/16.8 to 16.6/16.9/17|1.2 to 0.9|87 to 101|308921 to 396097|94/25 to 109/32|
|Gate|16.7/16.9/17.6 to 16.7/17/17.3|0.8 to 1|63 to 74|129966 to 200909|98/25 to 113/32|
|Stadium|16.7/16.8/17 to 16.7/16.8/16.8|0.9 to 1|78 to 95|202303 to 304499|104/28 to 119/36|
|Shops|16.6/16.9/16.9 to 16.6/16.8/17|1.1 to 1|103 to 120|562722 to 637800|123/32 to 138/43|
|Approach|16.6/16.8/17.1 to 16.7/16.8/17.1|0.8 to 1.1|90 to 103|182223 to 293753|124/29 to 139/40|

Navigation to first ready 3729.7 to 4194 ms. Street tile p95 849 to 1008 ms, over 500 ms. Readiness excludes guaranteed fleet completion. GLB 1,628,144 B, offline gzip estimate 502,047 B. Loader and pool chunks 43.88 and 2.62 kB minified. Injected 503 then successful local GLB request took 26.2 ms for the successful request alone on emulated phone in the final run (49.1 ms in the earlier trial). No new external textures. Existing 731707 B 1K asphalt and 256 square grain cost about 5.67 MiB combined assuming RGBA8 with full mips. The 192 square speedometer adds about 0.19 MiB with mips. Excludes shadows, bone textures, GPU buffers and driver allocations. Counts do not prove GPU stability. Historical stalls, switching, cold loads, heat and long-session residency remain open. See data/before69.json, after69.json, mobile69.json and ride69.json locally.

## Phase 6.9.1 | Geospatial investigation

Local Windows headless Edge via Playwright, SwiftShader allowed, renderer backend unconfirmed. Fresh contexts on separate Vite servers. Same 1280 × 768 street pose, 72 degree vertical FOV, moving traffic, 2 s settling then 6 s requestAnimationFrame sampling. Single run per path, experimental first, dev transforms and background work may affect readiness. See data/geo691.json.

|View|Ready ms|Resource transfer B|Frame p50/p95/p99 ms|Calls|Triangles|Geometries/textures|Tile p95 ms|
|---|---:|---:|---|---:|---:|---|---:|
|6.9|4980|5253419|16.7/17/17.3|80|232215|81/23|1212|
|6.9.1|7025|7136290|16.7/17/33.2|82|250643|83/24|1203|

Resource Timing excludes navigation. JPEG request 320.5 ms. Additional geometry has 320 triangles in one mesh. Dynamic counts vary. Full 3987 × 1908 RGBA8 with mips about 38.7 MiB estimated, excluding decode. No measured GPU memory, isolation of startup cause or sustained stability. Historical cold load and switching stalls remain. Prototype recording 76.922 s playback, 518.33 m, zero tile errors. [Costs](REAL_WORLD_RECONSTRUCTION_OPTIONS.md).

## Phase 6.9.2 | Photographic pipeline

External Chicago demonstration. OpenCV 4.12 and NumPy 2.2.6. Processing 3.776 s after imports, 0.345 px median vertical correspondence residual. Preview 61,947 triangles / 1,568,976 B. Detail 353,635 triangles / 8,451,868 B. One draw, one geometry and one texture after refinement. Detail mipmapped RGBA8 texture estimate 9.57 MiB plus 7.54 MiB vertex, UV and index data, excluding driver, render targets, decoders and transient preview. GPU memory not directly measured.

|Scene|Ready ms|Frame p50 / p95 / p99 ms|Resource transfer B|
|---|---:|---|---:|
|6.9 Kigali street (previous)|4980|16.7 / 17 / 17.3|5253419|
|6.9.1 Kigali photo (previous)|7025|16.7 / 17 / 33.2|7136290|
|6.9.2 Chicago desktop|747|16.7 / 16.8 / 16.9|12034340|
|6.9.2 Chicago phone emulation|590|16.6 / 16.8 / 16.9|12034040|

Windows headless Edge at 1152×720 and 390×844, local Vite, SwiftShader permitted, backend unconfirmed. Detail loaded before 5 s stationary requestAnimationFrame sample. One run each. No physical phone, thermal or long-session test. Previous rows include the full game with different timing criteria. No speedup or visual score implied. Final silent recording played for 16.003 s, 5,024,877 B. See data/capture692/metrics.json and [cost assumptions](RECONSTRUCTION_TECHNIQUE_COMPARISON.md).

## Phase 6.9.3 | Kigali pilot

[Measured optimization](ASSET_OPTIMIZATION_RESULTS.md). Chicago 8,451,868 to 1,712,736 B and 353,635 to 169,743 triangles with one draw. [Multi-view processing](MULTIVIEW_RECONSTRUCTION.md) on CPU registered 12/12 and 9/9 Minnesota views. Short runs do not resolve existing geographic cold loading, stalls, sustained memory or physical mobile acceptance.

## Phase 6.9.4 | [Intake report](reports/PHASE_6_9_4_REPORT.md)

No Kigali asset to profile. Processing time, frame percentiles, memory and corridor costs remain unknown. Previous measurements apply only to their original fixtures.
