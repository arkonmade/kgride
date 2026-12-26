# Owner review | Benchmark A

**Open. Public beta preparation suspended.** [Review page](http://127.0.0.1:5173/tools/review69.html) · [KG 17](http://127.0.0.1:5173/?bench&arena=avenue) · [Arena](http://127.0.0.1:5173/?bench&arena=street) · [Ride](http://127.0.0.1:5173/?bench&arena=ride) · [Video](http://127.0.0.1:5173/data/ride69.webm).

Run npm run dev on loopback port 5173. Slide left for the reconstruction. Expand the reference picker and choose bkarena-amahoro-real.webp in public/kg-review-images. For the front elevation select bk-arena-view.png. Use amahoro-stadium.jpg at the stadium. File selection stays in the browser. Keep the images private. The 2022 viewpoint is approximate. At local x 3456.99, z -334.62, yaw 2.33 radians, the arena is on the left and shops on the right. The game camera is 1.8 m above sampled height plus bob, 72 degree vertical FOV. Street View calibration is unavailable.

Six fixed ground poses include HUD-on and HUD-hidden captures. Cockpit stays in both. Aerial uses compact UI only. The six studio views are isolated close-ups. Inspect actual moving agents along the street too. Use WASD or arrows, free look, R, pause and overview. Production location link /?at=3426.98,-309.28 opens the destination for landing.

Local captures are intentionally ignored. Preserve data/before69-* and before69.json. To regenerate the old pair use c57e8a9 with the current tools/arena.mjs harness and only the DEV start poses from src/main.ts applied in a separate checkout. Run node tools/arena.mjs before69 there and copy only the generated evidence. For new captures run node tools/arena.mjs after69, node tools/test69.mjs and node tools/ride69.mjs sequentially. Verify with node tools/checkReview69.mjs after npm run build. Requires local Edge and the supplied reference file.

Physical desktop and phone checks remain outstanding. Use the same route and quality, cold then warm. Record device, browser, resolution, frame spikes and battery/temperature after ten minutes. On a phone use private USB port forwarding to loopback, test portrait and landscape, steering, braking, landing, reset and audio. Test crossings and check the rail openings. Attach local diagnostics voluntarily. No external upload.

|Owner score out of ten|Street|Identity|Recognition|Vehicles|People|Enjoyment|
|---|---|---|---|---|---|---|
|Target|7|7|7|7|7|7|
|Decision|Pending|Pending|Pending|Pending|Pending|Pending|

[Quality criteria](VISUAL_QUALITY_STANDARD.md) · [Gaps](VISUAL_GAP_ASSESSMENT.md) · [Scale proposal](RECONSTRUCTION_BENCHMARKS.md). Do not begin B, C or citywide work until approved.
