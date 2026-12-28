# Startup and performance recovery | Phase 3.1 / 4.1.1

Windows Core i7-1255U, Node 26, headless Edge 159.0.4402.78 via Playwright Core. ANGLE Intel Iris Xe D3D11 reported for room clients. 980×600 desktop and 390×844 mobile emulation. Vite processes were already running. The old room server was restored without source changes for the baseline. Same machine, programs and sequence for the uninstrumented comparison. No forced power profile, no control over background tasks, radio conditions or thermal load. All sockets local. Developer benchmarks, not phone guarantees.

## Competitive search

Production preview on 4182. Run node tools/findLoad.mjs 2 then node tools/findLoad.mjs 8. Two rendered browsers plus zero or six scripted WebSocket clients. Matched bicycles, no AI, two successive 120-frame desktop samples each. First row per configuration is 823f221. Second is revised. Delays are single touch injection to remote state observations including automation scheduling. Phase skew is the absolute reception difference on Hiding. Rates count inbound JSON bytes excluding framing.

|Run|Frame p50/p95/p99 ms|Heap MB|Bytes/s|Hz|Touch ms|Skew ms|
|---|---|---|---|---|---|---|
|2 baseline|16.7/19.1/25.3 and 16.5/19.4/21.0|64.2/69.9|5745/5789|9.50/9.55|277|0|
|2 revised|16.6/18.6/30.3 and 16.7/18.7/26.0|66.0/71.4|5461/5725|9.05/9.46|152|0|
|8 baseline|16.5/19.1/20.3 and 16.5/19.8/20.0|67.2/66.4|15551/15593|9.52/9.54|238|1|
|8 revised|16.6/18.9/23.1 and 16.6/19.0/20.2|67.7/67.4|15473/15598|9.46/9.54|89|1|

Frame p95 met 33.3 ms in both baseline and revised sessions. Previous reports of 53.9–75.1 ms were not reproduced under these conditions. The small p95 differences cannot establish causality. Two-client p99 increased. The touch observation improved in each case but missed 150 ms for two. A packet timed just after a server tick still waits for the next tick. No claim of sustained improvement or guaranteed 150 ms latency.

CDP main tasks across approximately four seconds changed from 1.874 to 1.749 s (two), 2.220 to 2.142 s (eight). Script 1.215 to 1.111 and 1.423 to 1.331 s. Layout 98 to 90 and 116 to 128 ms. Style 64 to 56 and 85 to 84 ms. Old code wrote identical text and repainted the arena at every snapshot. Cache DOM references and skip unchanged text, attributes and inset. Send changed controls at frame time with at least 60 ms between packets and retain a 100 ms heartbeat. No speculative prediction, additional client physics, unfiltered broadcast or server timer changes.

Representative five-second server windows counting Node preview CPU and RSS, not a standalone match process. Two baseline 109/32 ms at 93.3/92.1 MB, revised 109/62 ms at 160.5/161.2 MB. Eight baseline 203/125 ms at 95.4/94.9 MB, revised 187/171 ms at 162.6/162.8 MB. The new launcher built in the same process, a different memory history. Revised RSS later fell to 103 MB. No soak or leak conclusion. Two 500-tick runs of node tools/benchMatch.mjs measured simulation including geometry and contact p95 0.247/0.038 ms for two and 0.388/1.003 ms for eight. Visibility projection plus JSON p95 0.122/0.035 and 0.317/0.429 ms. No evidence for a networking rewrite.

## Solo startup and streaming

Run node tools/pivot.mjs LABEL --reload on 5173 twice per version. Local data/pivot-LABEL{cold,warm}{false,true}.json. Cold means a new browser context. Warm is an immediate reload. No OS cache flush. Standard solo traffic. Readiness waits for the existing 25-tile check. 80 rAF samples after ready, p99 equals the largest sample. Times ms, heap decimal MB, GPU counts geometries/textures. Final raw production JS 842919 bytes versus 841841. Unchanged Three.js chunk warning.

|Run|Ready|Frame p50/95/99|Calls|Triangles|Heap|GPU counts|Tile p95|
|---|---:|---|---:|---:|---:|---:|---:|
|base a cold desk|4623|16.7/19.0/25.1|99|477730|68.3|97/27|1057|
|base a cold touch|3014|16.6/18.4/37.4|62|341545|59.5|73/18|549|
|base a warm desk|2661|16.6/18.9/29.2|99|479264|79.6|97/27|417|
|base a warm touch|2651|16.8/18.7/30.9|62|341545|77.9|73/18|435|
|base b cold desk|4709|16.4/20.3/35.9|99|480376|67.8|97/27|1092|
|base b cold touch|2849|16.6/18.5/67.1|62|342911|64.4|73/18|528|
|base b warm desk|2716|16.5/19.6/28.9|99|478662|84.7|97/27|418|
|base b warm touch|2529|16.7/18.4/18.8|62|341545|75.5|73/18|452|
|final a cold desk|4712|16.6/20.2/24.0|99|477380|68.6|97/27|1106|
|final a cold touch|2784|16.6/19.0/29.2|62|340867|65.8|73/18|522|
|final a warm desk|2698|16.8/20.1/25.7|99|479016|82.7|97/27|433|
|final a warm touch|2629|16.7/18.2/20.7|62|340867|74.7|73/18|529|
|final b cold desk|4620|16.4/18.7/31.1|99|477380|68.8|97/27|1070|
|final b cold touch|3067|16.6/17.9/39.8|62|340563|59.5|73/18|528|
|final b warm desk|2841|16.5/19.0/35.2|99|479528|76.1|97/27|452|
|final b warm touch|2485|16.6/18.5/32.8|62|341545|76.3|73/18|447|

No consistent startup reduction. Desktop cold ready stayed around 4.6–4.7 s and cold tile p95 exceeded a second. Mobile-emulated ready still varies. Do not attribute startup changes to competition on a solo route.

## Diagnostic run with competing browsers

Run node tools/findLoad.mjs 8 --profile with 5173 and 4182. Test-only Playwright response instrumentation wraps Vite source functions and uses EXT_disjoint_timer_query_webgl2. The other client is preview. The normal-timer capture and other regression processes were active on this host. V8 sampling adds overhead. Keep this distinct from the main comparison.

Across hiding and search, 2555 desktop frames gave p95/max milliseconds of 14.3/378.9 for render submission including stalls, 11.32/79.91 GPU elapsed (679 completed queries), 0.1/26.2 tile commit, 0.1/3.4 streaming, 2.2/26.2 minimap including skipped calls, 1.0/7.4 remote interpolation, labels and poses combined, 0.1/4.5 per remote pose, 0.2/2.1 for own pose and control handling. p95 draw calls 152 and triangles 506750, including other riders. CPU and GPU intervals overlap. Camera and scene differ from solo, so no isolated GPU subtraction. Render work, including possible driver waits, was substantial relative to message handling.

511 match frames gave p95/max 0.1/2.7 ms JSON decoding and 0.4/4.0 ms HUD handling. Browser outgoing buffered bytes sampled before send stayed zero. The browser smooths toward the last server position each frame, with no duplicate integration or prediction rollback. Pre-smoothing separation p95 zero and max 0.566 m on this mostly stationary run. No inference about fast motorcycling. Sampled garbage collector frames 0/1577 over the CDP search interval, insufficient to exclude GC stalls. Main tasks occupied 4.620 of 5.860 s, including 3.253 script, 0.180 layout and 0.123 style seconds.

Frame p50/95/99 reached 22.1/37/53.6 and 23.6/34.5/46.6 ms. Browser heap 72.7/73.5 MB. Inbound 19596/15548 bytes/s, observed 11.84/9.39 deliveries per second. Delivery batching can exceed the nominal 10 Hz over a short window. Phase gap 0 ms. One touch observation 673 ms. Both targets were missed in this instrumented run. The effects of profiling, browser contention and scheduling were not independently controlled. No reduced graphics, disabled game features or relaxed checks were used.
