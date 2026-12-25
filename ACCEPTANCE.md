# KGRide Phase 2.2 | KG 2 Avenue review

Owner review pending. No change to the playable boundary, HUD layout or major phase.

[Compare four matched views](http://127.0.0.1:5173/tools/corridor.html) | [Continuous street ride](http://127.0.0.1:5173/data/kg2.webm) | [Performance](PERFORMANCE.md) | [Assets](ASSETS.md)

## What to inspect

The test segment follows 14 connected mapped road sections, 430.87 m from local Z -208.02 to +195.98 through tiles -1_-1 and -1_0. It includes a bend and a tile seam. The comparison uses identical stationary poses, sun and field of view. Drag the split at spawn to inspect asphalt grain and paving, at the bend to inspect curb openings, paint setbacks and drainage, and at the ridge to compare vegetation silhouettes and facade depth. Check portrait framing with the original controls visible.

The mapped geometry, elevations, labels and original building fields match 4cd87d9. Thirteen building records gained available source tags. Villa, terrace, screened facade and portico treatments are estimates, including the embassy entrance. Palms, gardens, compound edges, drain spacing, curb paint and lane markings are illustrative. Adjacent street imagery informed the palette. No exact property appearance is certified.

Solid corridor wall panels now impede the bicycle. Gate openings remain usable. Decorative trees and some inferred frontages lack collision. Minor junction seams, slope intersections and detail changes beyond the corridor still need visual inspection. The camera video is a silent canvas capture without DOM controls. Edge decoded 1601 frames over 60.268 seconds with no media error. All four comparison pairs loaded and the video decoded at 5, 28 and 51 seconds.

## Reproduction

Use the repository root, installed dependencies and Microsoft Edge. Run npm.cmd run dev on port 5173. Keep review media local. To recreate the baseline, run the two screenshot tools against a separate checkout of 4cd87d9 using before22 as the label, then copy those PNGs into this checkout's data/ directory. Run the following commands one at a time. Capture commands replace the corresponding local outputs.

    npm.cmd run build
    py tools/check_world.py
    py tools/check_corridor.py
    node tools/views.mjs after22
    node tools/smoke.mjs after22
    node tools/ride.mjs
    node tools/avenue.mjs
    node tools/recovery.mjs
    node tools/corridor.mjs --film
    node tools/verify-media.mjs
    node tools/corridor.mjs

The last two corridor runs use isolated servers on 5175 for film and 5174 for endurance. The geography checks require local commits 8c50021 and 4cd87d9. The build and both checks passed, preserving 2262 unique road segments.

## Physical device checklist

1. Run npm.cmd ci if dependencies are missing, then npm.cmd run build. For desktop run node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4173 --strictPort and open http://127.0.0.1:4173/?perf.
2. For a phone, stop preview and substitute the computer's private LAN IPv4 address in both command and URL on trusted Wi-Fi. Serve only the production preview. Stop it with Ctrl+C when done.
3. Record hardware, OS, browser, resolution and refresh rate. Ride both directions with WASD or arrows and test R. On the phone hold acceleration while steering, test reset and rotate both ways. Toggle P on desktop. Check wall stops, gate openings, slope contact, drains, turns and the seam. Watch for flicker, gaps or a disappearing surface.
4. After warmup, repeat the same route for 15 minutes. Log mean and p95 frame times, calls, triangles, geometry and texture counts, pending jobs, failures and tile latency at each pass. Compare the same view each time. Investigate persistent growth, missed controls or stalls. Target 60 fps desktop and 30 fps mobile. Physical results remain outstanding.

## Continuous ride result | Passed

One uninterrupted 901.01 second run in headless Edge at 640 x 400, SwiftShader fallback allowed. After one initial placement the harness steered by simulated keyboard events. It traveled 5640.95 m with 13 U-turns and 14 tile boundary crossings. The minimum speed after startup was 1.03 m/s. Maximum absolute X offset from the route at the same Z was 2.65 m including turns.

54061 frame callbacks averaged 60.0 Hz. Every 30 second window recorded 16.8 ms p95. The longest interval was 66.6 ms. Sampled geometry counts ranged from 123 to 214 and textures from 33 to 39. The worker reported 160 cache hits in 190 jobs with zero failures. Final tile p95 was 177.9 ms with 25 resident tiles and none waiting. See local data/soak22.jsonl. An earlier interrupted run was excluded.
