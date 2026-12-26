# Reconstruction choice | Phase 6.9.2

## Same question, different evidence

|Method|What it preserves|What failed or remains unknown|Decision|
|---|---|---|---|
|A. Textured mesh|Measured stereo parallax separates the Chicago lion from the entrance. Windows, trim and stairs inherit real texture.|Two views give noisy partial relief. Incomplete wall, no backs, no calibrated scale. A general multi-view workflow is untested.|First choice for a cleared KG 17 pilot with surveyed control.|
|B. Gaussian splatting|Can approximate view-dependent appearance with many registered views.|Two nearly parallel views and no local CUDA device make a training comparison impractical. Potential floaters, alpha sorting, overdraw, no reliable ride surface.|No training, quality score or performance claim. Test only with a successful pose set and approved hardware.|
|C. Photo facade|6.9.1 retains road, bicycle and traffic while showing real glazing and perforations.|Remera depth, side returns, setbacks and roof remain estimated. Baked reflections and poles.|Fallback for verified planar sections only. Avoid projecting across unseen elevations.|

[6.9 entrance](http://127.0.0.1:5173/data/geo5173.png) · [6.9.1 same pose](http://127.0.0.1:5173/data/geo5191.png) · [Chicago matched-only](http://127.0.0.1:5173/data/capture692/raw.png) · [Chicago with bounded interpolation](http://127.0.0.1:5173/data/capture692/front.png). The two countries and workloads differ. This evidence measures feasibility and defects only. It cannot establish Kigali recognition or speedup.

## Tool screen

Upstream documentation reviewed. Availability means an upstream project exists. Only the local CPU OpenCV and Three.js path was exercised. Check binaries and bundled modules separately.

|Tool|License and hardware|Use|
|---|---|---|
|[OpenCV](https://opencv.org/license/)|Apache 2 for this version, CPU headless wheel, dependency notices apply|Stereo, SIFT, image checks.|
|[COLMAP](https://github.com/colmap/colmap), [GPU guidance](https://colmap.github.io/faq.html)|New BSD, CPU feature extraction and sparse SfM possible, standard dense stereo requires CUDA|Next pose solver. Export cameras and sparse cloud.|
|[OpenDroneMap](https://github.com/OpenDroneMap/ODM), [installation](https://docs.opendronemap.org/installation/)|AGPL-3.0, CPU and RAM intensive. Check distributed or hosted modifications.|Aerial surveys, textured output and orthomosaics.|
|[Meshroom / AliceVision](https://github.com/alicevision/Meshroom)|MPL 2.0 core, check components. Standard dense pipeline expects CUDA. CPU draft options limited.|Visual diagnostics and multi-view processing.|
|[Nerfstudio](https://github.com/nerfstudio-project/nerfstudio), [setup](https://docs.nerf.studio/quickstart/installation.html)|Apache 2.0. Standard Splatfacto training needs compatible PyTorch/CUDA hardware.|Optional training and PLY export, not a mesh.|
|[Spark](https://github.com/sparkjsdev/spark/blob/main/LICENSE)|MIT Three.js renderer. WebGL2, sorting and GPU memory require device testing.|Evaluate trained splats and depth integration separately.|
|[Blender](https://www.blender.org/download/requirements/), [license](https://www.blender.org/about/license/)|GPL, desktop graphics and adequate RAM. Not found on PATH.|Cleanup, decimation, UV baking and glTF export.|
|[glTF](https://github.com/KhronosGroup/glTF/blob/main/LICENSE.adoc) / [3D Tiles](https://github.com/CesiumGS/3d-tiles/blob/main/specification/LICENSE.adoc)|Format terms separate from assets. glTF license distinguishes specification and code. 3D Tiles specification CC BY 4.0.|GLB loads directly in Three.js. Hierarchical tiles need a renderer and memory limits.|

## Scenarios in USD, planning estimates only

Assume one simple building, one 155 m corridor, then 8 km of selected frontages per km². Round up to 52 corridors and 1291 for 25 km². Count overlapping corners once per block. No claim that this captures every property. Nominal 5 MB per phone frame, working space five times original size, 200 MB optimized per corridor, 40 MB per building. Labour includes capture, registration, masking and QA at USD 200/day. Excludes travel, equipment, permits, retakes, rights and tax.

|Scope|Phone frames|Raw / working GB|Delivered GB|Person-days|Labour USD|Compute hours|
|---|---:|---:|---:|---:|---:|---:|
|One building|80|0.4 / 2|0.04|1–3|200–600|2–8|
|One corridor|200|1 / 5|0.2|2–5|400–1000|4–24|
|1 km²|10400|52 / 260|10.4|104–260|20,800–52,000|208–1248|
|25 km²|258200|1291 / 6455|258.2|2582–6455|516,400–1,291,000|5164–30984|

Professional ground scenario per corridor assumes 300 × 15 MB frames, 22.5 GB working, a USD 700 crew day and 1–3 processing days, USD 900–1300 total. Per building allow half a block. Multiplying by 52 or 1291 gives USD 46,800–67,600 or USD 1.16–1.68 million. Better control and repeatability require verified operator deliverables.

Permitted drone scenario assumes 600 × 15 MB frames per km², 45 GB working, USD 1500 survey plus 3–8 processing days per km², USD 2100–3100 or USD 52,500–77,500 for 25. Small-site mobilization may dominate. Obliques and ground passes still needed. Dataset acquisition instead may eliminate flight labour. Budget 2–5 integration days per km² plus a written license quote, USD 400–1000 or USD 10,000–25,000 plus rights. These are illustrative inputs, not supplier rates or guaranteed coverage.

Test 64 GB RAM, SSD and 12–24 GB CUDA VRAM for dense blocks before any purchase. Local 16 GB Iris Xe proved sufficient only for small CPU stereo. At USD 0.08/GB, streaming 30 MB per visit costs USD 2.40 per 1000 visits. Sending the whole 25 km² package to a visitor would cost about USD 20.66 each. Target localized streaming and compressed textures. At USD 0.025/GB-month the scenario's 258.2 GB delivery set alone costs USD 6.46/month. No paid resources used.

A small team can test one measured block. Citywide ground capture is financially premature. Seek licensable survey blocks first and reserve ground work for high-value frontage.
