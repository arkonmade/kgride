# Architecture choice | 6.9.1

Keep one Three.js camera, renderer, depth buffer and simulation. Separate appearance from a stable collision and ride surface. The experiment modifies the in-memory dev transform only. Its source-string anchors deliberately fail on incompatible main.ts edits. This is a disposable harness.

|Option|Operations and integration|Risks and decision|
|---|---|---|
|A Existing|Metric tiles, flight and activity already share terrain and occlusion. Worker batches and LOD work on mobile.|Fastest maintenance path. No photometric evidence in footprints. Keep as fallback and gameplay layer.|
|B Three.js plus [3DTilesRendererJS](https://github.com/NASA-AMMOS/3DTilesRendererJS)|Render authorized ECEF content under a common local transform, update camera and renderer resolution each frame. Set screen-space error and LRU budgets, hold parent until children cover it.|One depth buffer. Test attribution, abort, eviction, texture codecs and picking. No verified Kigali feed, so no SDK dependency yet.|
|C [CesiumJS](https://cesium.com/platform/cesiumjs/)|Globe, geodesy, terrain and tiles built in. Port gameplay into local frames or sync ECEF camera position, direction, up, FOV, aspect and near/far every frame.|Two canvases cannot ordinarily share depth. Duplicated GPU work, flight integration, terrain sampling and maintenance costs. Library license separate from hosted content. No migration.|
|D Hybrid textured meshes|Keep current engine. Stream original indexed local GLBs with measured control points and KTX2 tiers. Anchor to existing tile owners and visibility. Prototype tests one unlit textured arc.|Recommended first. UV seams, baked shadows, precision and stale surveys require QA. Replace overlapping proxy surfaces only when ready.|
|E Local photogrammetry or splats|Generate source geometry externally. Decimate to D or package hierarchically for B. Splats require view sorting, depth handling and independent collision.|Test a measured corridor before scaling. Alpha overdraw and mobile memory are major risks.|
|F Data-enriched fallback|Use verified levels, measured heights, materials and roof parts in A with confidence flags.|Low bandwidth and cheap instancing. Explicitly mark inferred structures. Cannot establish actual windows or identity.|

## Registration contract for a future survey

Existing city projection uses longitude first internally, x = (longitude − 30.084) × 111255 and z = (−1.955 − latitude) × 110575. North is negative z. UI entry uses latitude first. The requested point lies outside the current playable extent. The arena square is x 3000–4000 and z −750–250. The harness constrains riding and rejects landings outside the square. Overview retains the wider map. Coordinate search snaps only to KG 17 within 60 m. Enter on the documented bench links.

For a WGS84 mesh, transform geodetic coordinates and ellipsoidal height into ECEF in double precision. Subtract an ECEF anchor before GPU upload. Rotate the difference into local east, north and up. Map to (east, up, −north) in Three.js. Reproject tile control vertices through the existing scale for the final fit. Never treat the current fixed-scale grid as exact ENU. Convert orthometric versus ellipsoidal height with a documented geoid model. Check residuals at road, kerb, gate and roof control points. Resolve systematic errors in authoring. Do not warp walls per frame.

Use the existing terrain sampler for the bicycle and simplified independent road and building colliders. Remove scanned moving subjects and duplicate ground. Depth-test dynamic actors against cleaned static surfaces. Keep simulated vehicles on the road graph, avoid double vegetation and reject scans where occluded traffic lanes cannot be reconstructed. Limit mobile texture residency and stream coarse LOD first. Validate transitions during aerial descent and reverse traversal.
