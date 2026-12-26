# Asset optimization results | Phase 6.9.3

[Original](http://127.0.0.1:5173/experiments/capture693/?chicago=original) · [Optimized](http://127.0.0.1:5173/experiments/capture693/?chicago=small) · [Original side](http://127.0.0.1:5173/data/capture693/original-side.png) · [Optimized side](http://127.0.0.1:5173/data/capture693/small-side.png).

## Matched Chicago comparison

|Measure|Existing detailed GLB|Optimized GLB|
|---|---:|---:|
|GLB bytes|8,451,868|1,712,736|
|Vertices|182,929|90,983|
|Triangles|353,635|169,743|
|Decoded vertex and index bytes|7,902,200|3,492,644|
|JPEG bytes|548,150|548,150|
|Resource Timing transfer B|10,466,843|3,753,340|
|Observed ready ms|799|569|
|Frame p50/p95/p99 ms|16.7 / 16.9 / 17.3|16.7 / 17.0 / 17.1|
|Draw calls / meshes / textures|1 / 1 / 1|1 / 1 / 1|

One local headless Edge run per case, Vite development server, separate contexts, fixed 1100 × 720, SwiftShader allowed. Ready means the detailed mesh was seen by browser polling. Transfer excludes navigation. Frames sampled over 5 s after readiness. Timing variation is large. An earlier pair measured 897 and 900 ms. No demonstrated reliable frame or loading advantage. GLB size fell 79.7% and triangle count 52.0%. The initial architecture proof still has holes. Neither test measured real GPU memory, network throttling, sustained device heat or blind recognition.

The experiment uses meshoptimizer 0.22 from the installed dependency tree to simplify with boundary locking, reorder triangles, normalize UVs to 16-bit and apply EXT_meshopt_compression. Object-space positions retain floats. Loader requires MeshoptDecoder. The code handles the exact indexed 6.9.2 layout only. Texture RAM remains about 9.6 MiB with RGBA8 mips. The same JPEG was retained to isolate geometry changes.

compare.py compares RGB-equivalent channel error in the same 740 × 450 central crop excluding HTML, including background. Front MAE 0.058 of 255, PSNR 58.27 dB, 0.0024% of pixels changed by more than 10 in any channel. Lateral displacement +0.8 relative units yielded MAE 0.356, PSNR 46.75 dB and 0.185% above threshold. Source holes persist along the silhouette and steps. These are image differences, not building accuracy.

## Delivery choices

- Two LODs load sequentially for Minnesota. Dispose preview after detail. This raises total bytes and improves access to an early view. No measured first-paint advantage established.
- Each reference mesh already uses one projected texture. A larger atlas helps only after combining multiple views. Remove occluders and pack UV islands with mip gutters. JPEG reduces transfer but does not reduce GPU allocation. [KTX2/Basis](https://github.com/KhronosGroup/KTX-Software) is a future device test for GPU-resident compression. [Draco](https://github.com/google/draco) would require another decoder. Neither codec was benchmarked.
- Spatial partitioning should follow ownership and measured visibility. Keep the original bounds, overlap borders and parent until all children are ready. Avoid sending whole district packs. The current proof is one surface per reference with no spatial traversal.

## Practical choices for 25 km²

Assumptions per km², USD 200 per labour day, USD 0.025 per GB-month stored and USD 0.08 per GB delivered. Exclude tax, permits, licences and new equipment. No vendor prices obtained. Estimates are planning ranges.

|Path|Inputs / delivered per km²|Compute / labour per km²|25 km² implications|
|---|---|---|---|
|A Existing licensed textured survey|10–80 GB / 1–5 GB|4–24 CPU hours QA and conversion, 2–5 days|25–125 GB delivery, USD 10k–25k labour plus unknown licence. Prefer a 32 GB workstation. No verified licensable city product yet.|
|B Overlapping aerial images|20–100 GB / 2–10 GB|12–72 compute hours, 3–8 days, 64 GB RAM, 12–24 GB VRAM preferred|50–250 GB delivery, USD 15k–40k labour plus flight or source fees. Roof bias and occluded walls require ground capture.|
|C Selected ground frontages|10 sites × 40 stills × 5 MB = 2 GB / 20–100 MB|1–6 h per site including retries, 1–3 days per site. Pilot CPU class 16 GB, larger sets need testing.|0.5–2.5 GB delivered for 250 selected sites, USD 50k–150k labour. Partial coverage only. No claim this reconstructs every building.|

An observed compressed Chicago mesh was 1.71 MB. This informs the lower end of a single-surface allowance only. At full 25 km², B delivery storage alone costs USD 1.25–6.25 per month. For any strategy serving a 30 MB local subset to 1,000 visits costs USD 2.40 in egress under these assumptions. Raw working copies can require several times input size.

Recommend C for one 20–30 m pilot and seek A in parallel only with owner permission. Evaluate B for rooftops if rights and overlap are confirmed. Avoid committing to citywide capture before testing geometric checks, human recognition and maintenance cost.

## Phase 6.9.4 | [Intake report](reports/PHASE_6_9_4_REPORT.md)

No local mesh available for a paired comparison. External compression ratios cannot establish a Kigali quality target.
