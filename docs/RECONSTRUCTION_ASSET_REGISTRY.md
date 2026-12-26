# Georeferenced replacement contract | 6.9.3

experiments/capture693/registry.ts implements an isolated pre-batch adapter. No production tile or live building is replaced. Its tests use an unlocated box fixture only. The Minnesota and Chicago data have no Kigali registry entries.

## Record

|Field|Meaning|
|---|---|
|buildingId|Unique OSM tag string from the owning compiled Building. Untagged objects cannot be matched safely.|
|latitude, longitude|WGS84 decimal degrees. The horizontal anchor must agree with the local projection within 0.5 m.|
|position|World XYZ in metres, east, terrain-compatible elevation, south. Confirm vertical datum independently.|
|rotationY, scale|Yaw about up in radians and positive scale. Bake surveyed pitch and roll into a levelled asset first.|
|bounds|Two world XYZ corners of the accepted envelope. Validate against kerbs and neighbouring property.|
|contacts|At least three representative local XYZ base samples. Select separated points along the real plinth.|
|source, license|Provenance and license identifiers. Nonempty fields do not grant legal rights. Retain signed scope separately.|
|confidence|draft remains procedural. Only checked assets may enter replacement preparation.|
|lod|Ordered GLB paths with increasing positive maxDistance in metres. Supply a trusted, vetted local loader.|

## Integration boundary

Register once and call prepare with the owning building list, camera distance, terrain sampler and async loader. The function returns a visual list excluding accepted replacements, an asset group and the unchanged collision input. Build a fresh visual batch with the returned list, then swap it and the group together in one frame. Avoid altering original tile contents or rebuilding roads and terrain. Retain old visuals until preparation succeeds. A future streaming adapter must reject stale worker generations and dispose retired assets with shared resource accounting.

Terrain contact tolerance is 15 cm at control samples. The envelope check requires intersection with the footprint bounding box and proximity to the base samples. These are rejection checks, not proof of continuous contact. Preserve mapped colliders only if the survey agrees. Inspect footprint offsets, entrances, steps, traffic and pavement clearance before approval. No runtime correction for bad control or foundation slope. On failed loading or failed checks the procedural object stays.

Seven browser fixture cases cover near and distant assets, out-of-range fallback, invalid elevation, load failure, duplicate registration and inconsistent GPS. The fixture verifies that another object and all collision inputs survive. The existing game renderer is unchanged. No tested live substitution of a Kigali survey, geographic streaming of reconstruction tiles or measured collision QA yet.

## Phase 6.9.4 | [Intake report](reports/PHASE_6_9_4_REPORT.md)

No Kigali entry added. Station B identifies a capture area only. Verify a specific footprint, independent surveyed controls and usage rights before replacement.
