# Phase 6.9 | Visual hold

The owner rejected street quality. Public beta preparation is suspended. No distribution or Phase 7 approval. [Benchmark A review](VERTICAL_SLICE_ACCEPTANCE.md) is pending. The record below applies to the historical candidate only. RC2 and the private diagnostic archive remain frozen. A GLB build uses a separate benchmark-a package name if packaged locally.

# Private beta evidence

Ready for restricted private testing only. No real tester ratings or completed hands-on device trials. No distribution approval.

|Archive|Bytes|SHA256|
|---|---|---|
|KGRide-6-rc2.zip|3242367|a1de42319862f76552a92140d5c70dd2f5be1b0ab5a7d0c46e3c178e28bd33e6|
|KGRide-6-review.zip|3244477|94125db99186eef87ff9322ef562e355effb21ad91d4bfa9f8968afc749bc70e|

Both contain 464 entries with the same world digest. See [setup](BETA.md) for exact reproduction. Local evidence files data/68-msedge.json, data/68-chrome.json and matching PNGs are ignored.

## Automated observations

Windows 11 build 26300, Core i7-1255U, about 16 GiB RAM, Intel Iris Xe reported by Windows. Playwright headless at 980 by 640, renderer hardware acceleration unverified. Cold means a fresh browser context, warm means one same-tab reload after map readiness. OS caches were not flushed. Default High and Normal while cycling. Adaptive selected just before exporting while paused. Settings in the file reflect export time.

|Browser|First map ready ms|Reload ready ms|First riding on reload ms|Frame p50/p95/p99 ms|Max ms|>100 ms|Activity CPU p95 ms|Reload tile p95 ms|
|---|---|---|---|---|---|---|---|---|
|Edge 159.0.4402.78|3326|1619|4412|16.7/16.9/50|266.5|3|1.5|290.6|
|Chrome 159.0.8154.113|3518|1713|4535|16.7/17/66.6|283|3|1.4|307.3|

Both unmodified RC2 and companion launched, landed, accelerated and paused. No observed crash, unhandled error or off-origin request. In separate diagnostic runs each browser exported one injected HTTP 503 tile failure with zero retries remaining after recovery. Each reload export contained 25 loaded tiles, 160 geometries and 41 textures. Thermal state, subjective responsiveness and actual phone behaviour unknown. No hands-on observations inferred.

The reload frame sample covers overview, descent, three seconds of pedalling and pause, including long frames. First readiness is measured from navigation to the first rendered callback with the tile set ready. It differs from individual tile processing. A preliminary run warmed the cache before the first recorded navigation and was discarded for cold comparison. The corrected first trial gave Edge 3440/1654 ms and Chrome 3436/1705 ms. Final results above use pinned archives.

P95 cold tile processing remains over 500 ms in the development capture (838.7 ms). Prior East switching p99 133.3 ms exceeds the 33.3 ms desktop target. No replacement East benchmark or endurance trial this phase. Shared interruptions, frame spikes near 900 ms and sustained GPU memory behaviour need device evidence. Retain 60 FPS capable desktop and 30 FPS mid-range phone goals.

## Pending participation

Owner to complete one baseline and one instrumented journey per [matrix row](DEVICE_TEST_MATRIX.md). Start with Windows and mid-range Android. Use [guide](PRIVATE_BETA_GUIDE.md) and [feedback](PRIVATE_BETA_FEEDBACK.md). Append anonymized results only with permission. Keep optional files private.

|Device class / browser / build|Wait / responsiveness|Crashes / heat / visual defects|Repeatable issue and action|Status|
|---|---|---|---|---|
|Integrated Windows, Chrome Edge Firefox||||Pending|
|Dedicated Windows, Chrome Edge||||Pending|
|Mid-range Android Chrome||||Pending|
|Lower-powered Android Chrome||||Pending|
|iPhone Safari||||Pending|
