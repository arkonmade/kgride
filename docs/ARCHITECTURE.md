## Protocol 3 | Race and player services

Match manages shared room roles, countdown, reconnect grace and outcome transitions. courses.mjs constructs a graph of cleared road segments and orders gates. All race advancement uses server movement. Profiles receive only eligible completion aggregates. SQLite and the operator boundary are described in [local review](LOCAL_REVIEW.md). The review port is 4183.

---

## Package A continuation

Browser and server share the vehicle registry and handling primitives. Hatchback movement tests a rotated perimeter and centre on translation and a candidate orientation before turning. The caller supplies indexed geometry tests. Reverse requires both inputs at rest and uses the same probes at 2 m/s. Reverse travel drives local wheel animation separately from the forward odometer. Do not use client distance or visual interpolation for competitive rewards.

Flight projects onto the nearest eligible road and searches only across its width for a clear start. The landing and survey use src/landing.ts. The car adds a full-body veto at landing. Match views carry only the requesting player's optional obstacle label. Protocol 2 adds car to the vehicle union. Update client and server together. Original room limits and authority boundaries remain in place.

---

## KGRide 1.0 movement

See [collision policy](WORLD_COLLISION.md). Browser and authoritative server share geometric tests in src/solids.ts. Local recovery keeps bounded session memory. No map format, public asset, wire format or persistence migration.

---

## Multiplayer foundation and limited Find Me

[src/protocol.ts](../src/protocol.ts) defines commands and snapshot types. [Network authority](MULTIPLAYER_ARCHITECTURE.md), [gameplay](FIND_ME_GAME_DESIGN.md) and [test guide](MULTIPLAYER_PLAYTEST_GUIDE.md) supersede older feasibility notes. Use Node 26 for direct typed imports. No changes to public world or HTML.

---

## Phase 2.2 | Local social driving

The existing HTML shell stays byte-identical. main.ts mounts entry actions and solo status, and conditionally imports meet.ts. The server reads existing mapped KG 2 segments and projects lane positions onto them. Client collision and terrain checks for the first eight allocations are reproduced by tools/meeting.mjs. The room client reuses existing position, cockpit, world, navigation and vehicle modules. Only game coordinates are shared. The current [room architecture](MULTIPLAYER_ARCHITECTURE.md) is a local feasibility exception.

---

## Phase 2.1 | Current additions

practice.ts overlays mapped waypoints without changing routing. main.ts loads meet.ts only on request. The client passes peer poses to exterior.ts and marker bearings to navigation.ts. tools/rooms.mjs starts a separate local Vite preview process with one WebSocket endpoint. The default solo session needs no server connection beyond asset loading.

---

# Active driving slice

main.ts owns scene lifetime, simulation clock, input and render order. city/world and tiles.worker stream the same metric terrain, roads and building data. Materials, skyline, fleet and landmark assets stay scene-owned. activity separates lane rules, cars, pedestrians and occupancy queries. Flight owns exploration and pause. Navigation, audio and diagnostics remain independent.

[Vehicle definitions and simulation](VEHICLE_ARCHITECTURE.md) feed player poses to exterior.ts. garage.ts coordinates selection, model lifetime and [chase view](CAMERA_SYSTEM.md). cockpit.ts handles eye view. The HTML shell is owner-maintained. New UI mounts at runtime. tools/assets contains offline replacement checks. Tests remain under tools.

Future [networking and rooms](MULTIPLAYER_ARCHITECTURE.md) will own remote state. Match rules filter presentation and produce outcomes for progression. Advertising consumes approved placement metadata independently of physics. These boundaries are proposals. There are no empty runtime modules for them.

---

## Pre-pivot reference | Historical context only

# Kimihurura vertical slice

## Offline compiler
Run tools/places.py before tools/compile.py. The first uses HTTP byte ranges on the [Overture PMTiles archive](https://docs.overturemaps.org/examples/overture-tiles/) for Places release 2026-12-16.0. The second reads OSM XML bounded by 30.077 to 30.091 E and 1.962 to 1.948 S and decodes AWS Terrarium tile 12/2390/2070. RGB altitude in metres is 256R + G + B/256 − 32768. The approximately 38 m source is resampled bilinearly to 25 m. This cannot resolve curbs or street-level gradients accurately.

Origin is 30.084 E, 1.955 S. East is +X, up +Y, south +Z in metres. Local scale is 111255 m/degree longitude and 110575 m/degree latitude.
## World format
The bootstrap file map.json contains spawn [x,z,yaw], mapped trees, Overture places, background tile IDs and a coarse 61 by 61 elevation lattice. Elevations are integer centimetres relative to 1400 m. The edges array preserves full-resolution samples along all 250 m tile boundaries in row-major order. This keeps shared borders fixed when a detailed mesh replaces a fallback.

A tile key uses floor(x/250)_floor(z/250). Each JSON payload contains an 11 by 11 relief grid with shared borders, road segments [x,z,X,Z,width,name] with a 20 m margin, and buildings [exterior ring,height,seed,OSM building tag]. Closed ways belong to the tile of their mean vertex. The original playable boundary remains +/-730 m. Peripheral roads already present in the OSM source appear as background. No new region was imported.

## Runtime
The initial fallback meshes cover the original terrain extent. src/world.ts prioritizes the current tile, its eight neighbors and then the outer ring. Two jobs may be in flight. A worker fetches a tile and returns transferable vertex attributes and an ImageBitmap. Stale bitmaps are closed. LOD swaps preserve the existing mesh until replacement. Eviction disposes of instancing buffers, geometry, textures, images and private materials. The shared facade material remains live. The fixed elevation array retains refinements. Local prop instancing and terrain mesh creation run on the main thread. Three.js culls objects against the camera frustum.

src/roads.ts composites shoulder, pavement and path layers on a padded texture. src/markings.ts clips paint and curb tops along the same triangle planes used by the elevation sampler. Shared nodes with at least three motor-road segments suppress markings near junctions. Crossing positions, road widths, curb heights and planting are estimates. There is no surveyed sidewalk or bridge geometry.

src/architecture.ts generates seeded building styles. Convex quadrilaterals can receive pitched or hipped roofs. Complex rings use flat triangulation. OSM uses guide facade choices. Generic footprints receive estimated styles. Near buildings add fenestration, entrances and occasional balconies or front walls. src/environment.ts batches trees, light poles and sign boards by tile. Buildings and vegetation cast directional shadows.

src/main.ts integrates grade, pedaling, braking and drag. Damped steering feeds yaw, lean and handlebar motion. Movement samples collision at intervals of at most 20 cm using footprint bounding boxes, point-in-polygon tests, edge clearance, tree and pole radii. Decorative wall extensions and curb steps do not have separate collision surfaces. Steering at rest remains available. Keyboard, pointer controls and reset share input state.

## Data credits
- [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. Keep OSM-derived data under ODbL and make the corresponding data available when distributing.
- [Overture Maps Foundation Places](https://docs.overturemaps.org/attribution/), including Meta. Preserve source notices and review the release licenses before distribution.
- [AWS Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), Mapzen and contributing elevation providers including NASA SRTM. Review regional credits before release.

## Phase 2.1 implementation and provenance

- Mapped geometry. The OSM snapshot provides centerlines, footprint rings, use tags where available, tree nodes, barrier ways and gate nodes. Optional tile fields barriers and gates store buffered line segments and positions. A gate marker near a mapped span changes its treatment. Offsets, heights, materials, crossing stripes, drains and signs are estimates. A sign displays the mapped street name, while its mounting position is procedural. Overture labels and the original elevation samples remain unchanged.
- Estimated frontage. src/frontage.ts adds slope-following compound fronts near buildings and filters against mapped boundaries, roads and nearby building edges. It cannot infer exact property lines. The visual fronts and additional garden trees do not block riding. Mapped non-gate barrier spans, the original building polygons and previous tree and pole collision behavior remain active.
- Rendering. src/materials.ts extends Three.js standard lighting with seeded repeating grain, roughness, normal modulation and roof, masonry and glass treatments. Window highlights approximate changes in viewing angle. The ground atlas has trilinear mipmaps and device-limited anisotropy. Markings still use clipped geometry. Contact shading is baked into the ground around buildings and walls. This is a local approximation of occlusion. The directional shadow map refreshes on tile changes and four-metre sun target steps. The camera FOV, light colors, intensities and direction are unchanged.
- Vegetation. The original instanced models in src/vegetation.ts use branching meshes and seeded alpha-tested leaf clusters. Three detail levels share persistent templates and a locally generated texture. Per-tile instance buffers are disposed on eviction. There are no third-party vegetation models or textures. Species and garden planting have not been surveyed.
- Distant terrain. tools/compile.py samples the cached Copernicus surface model in 512 directions at 40 m intervals, selecting the highest apparent angle in each of three distance bands from a reference height of 1467 m. The southern extent is clipped by the input tile. src/skyline.ts draws compressed background profiles, which approximate visibility away from the origin. They never enter cycling physics or extend the ride boundary.
- References. The [Bike NYC mirror inventory](https://github.com/markldn/bikenyc-offline) informed separation of vegetation LOD, distant scenery and surface detail. [ASA Studio's Kigali work](https://activesocialarchitecture.com/) informed the palette of fired clay, metal roofs and shading details. No reference assets or code were incorporated.

### Skyline attribution

[Copernicus DEM GLO-30](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM), tile S02 E030, adapted to skyline profiles.

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

## KG 2 Avenue corridor

Building tuples may append a fifth field containing available OSM tags for name, building:levels and roof:shape. Existing fields remain compatible. The first footprint vertex within the corridor selection radius determines eligibility for the local style set. Tagged levels and supported roof forms guide generation. A name can select a style but does not verify the facade. Collisions now include solid corridor wall panels, leaving gate openings accessible. Estimated planting remains decorative.

main.ts coordinates input.ts, bicycle.ts and cockpit.ts. diagnostics.ts samples 120 recent frame intervals and refreshes twice per second. Resource counts describe Three.js objects, not bytes. Tile latency spans dispatch through scene assembly for recent successful jobs (up to 128), excluding GPU presentation. The worker retains up to 36 parsed tiles. A 10 second fetch timeout and delayed retries protect against stalled loads. Both corridor tiles retain detail across the shared edge. Movement requires ready detailed ground. See [asset register](ASSETS.md).

## Phase 3 runtime

flight.ts owns overview, descent, riding and pause. The overview samples terrain along a camera ray. Search and ?at=x,z links prefetch at the bounded destination, then snap to a loaded centreline at least four metres wide within 85 m. The selected street and full stream must be ready and collision-free before landing. The worker retries failures. Persistent outages can keep the launch disabled. Descent interpolates toward the bicycle over 2.5 simulation seconds. Riding alone advances physics. The selected start becomes the reset pose.

navigation.ts refreshes a 360 m north-up canvas every 140 ms using resident roads and in-bounds place names. cockpit.ts applies pointer offsets independently of bicycle yaw. sound.ts creates Web Audio noise filters on demand. Pause suppresses the mix.

landmarks.ts converts geographic coordinates with the compiler projection. Registry entries specify rotation about Y in radians, uniform scale, visible range in metres and optional collision radius in model units. Supply a local GLB or glTF model path, or a factory. The example uses the existing building collision and a procedural flag. The GLTFLoader is dynamically imported. Verify model scale, attribution and collision with a real file before adding a third-party entry.

## Phase 4 | Central Kigali

The Phase 4 runtime supersedes the pilot-only limits above. tools/kigali.json is the build input. tools/region.py synchronizes src/city.json, imported by both the worker and main thread. Manifest v1 fixes 250 m tiles, 25 m detailed terrain samples and a 1400 m offset with integer centimetres. The origin and metres per degree retain the local pilot projection. Use floor division for negative indices. The expanded box runs from tile (-5,-6) inclusive to (8,6) exclusive. X ranges from -1250 to 2000 m, Z from -1500 to 1500 m. The 20 m exterior safety margin leaves a 3210 by 2960 m riding rectangle before obstacles. Camera selection and physics use the same union. Terrain extends beyond the riding edge for the aerial view.

The first matching region owns each tile. The 36 pilot files come from public/world, the other 120 from public/city. The latter directory also contains combined map.json, sources.json and quality.json. These overlay the original data without rewriting the archived pilot, spawn, labels or KG 2 geometry. Background roads previously outside the pilot are superseded there by the regional source. Do not count buffered segments as unique across datasets.

### Runtime and scaling limits

A 50 m base grid is interpolated at 25 m with exact 25 m edge samples. Arriving tiles refine interiors. The overview uses the same centre, detailed neighbour and coarse outer-ring meshes, with aerial panning driving the loader. The fallback terrain mesh array still spans the manifest terrain rectangle. Objects allocate GPU buffers as they come into view. A wider expansion should page fallback meshes and partition the combined index before increasing the envelope.

The 100 m spatial hash maps road bounds, place points and collision candidate tiles. Polygon and segment tests remain exact after broad-phase rejection. Named destination matches use a lower-case lookup with substring fallback. Nearest launch searches include streets up to 125 m from a selected location. Presence in source data does not certify public access. The worker handles two outstanding jobs, promotes an approaching neighbour using a four-second velocity projection above 2 m/s and retains 50 recent parsed payloads. Scene ownership stays within a five-by-five window. The cache is separate from GPU resources.

### Reproducing the first connected region

Run from the root in PowerShell with the existing pilot, Python 3.13, and cached data/terrain.png from tools/compile.py. Reuse the dated files and public/city/sources.json checksums. The country extract is large. The original local rwanda.osm.pbf ended prematurely and is unused.

    py -m pip install --target data/libs -r tools/requirements.txt
    curl.exe -fL https://download.geofabrik.de/africa/rwanda/rwanda-261224.osm.pbf -o data/central.osm.pbf
    py tools/extract.py tools/kigali.json
    py tools/central_places.py tools/kigali.json
    py tools/region.py tools/kigali.json
    py tools/check_city.py
    py tools/check_world.py
    py tools/check_corridor.py

Each extraction accepts a configuration path. Overture uses the exact manifest bounding rectangle. The PBF reader retains tagged primitives in a buffered extent and applies a coarse Kigali filter on the first vertex of long ways. It does not reconstruct relation multipolygons. Preserve data/central.json, data/central-places.json and release-specific PMTiles ranges for offline recompilation. Upstream dated URLs can expire. Region compilation reuses extracts, rejects disconnected tile sets, verifies all pilot elevations, and writes changed outputs only. It still scans the local feature list. Rebuilding twice from the same inputs produced zero changed files on the second pass. The current workflow is additive. Removing regions or changing projection or terrain sources requires a separate migration and review.

### Evidence and estimates

The city quality report counts new tile records. OSM way IDs align with the arrays in each tile. New tree IDs and Overture record/provider IDs align with the suffixes of the combined tree and place arrays. Vegetation, land use and waterways are imported where tagged. Selected categories affect terrain color and water strokes. Others remain metadata. Waterway widths and road widths are estimates. The visual skyline remains the original compressed Copernicus profile, with increasing approximation away from its origin. Original procedural landmark meshes are batched with their owning footprints and follow normal tile LOD and building collisions. See ASSETS.md for verified geometry and estimates.

## Phase 4.6 | Runtime and compiler changes

The worker times geometry and painting separately. It reuses the elevation array, applies the current tile's 25 m refinement and caches up to 256 conversion colors. The main thread retains a local index per resident tile. Installing or removing one tile no longer rebuilds all neighbourhood indexes. Only one worker result is committed per animation frame. This is a count cap, not a millisecond deadline. Jobs can individually exceed a frame. Two jobs may be outstanding. Projected travel six seconds ahead prioritizes detailed mesh upgrades. The fallback surface window is limited to nine by nine tiles around the active centre. Removed fallback buffers and materials are disposed. The existing normal level-of-detail and 50-source cache bounds remain.

tools/region.py produces public/city/bootstrap.bin containing gzipped JSON with the combined map and flattened access geometry. Browser DecompressionStream handles decoding. Older clients and failed packed responses use the original map and access JSON. No HTTP content encoding should be added solely based on the internal format. tools/check46.py verifies the unpacked data byte-for-value against both source payloads. The new north terrain image must be cached before recompiling.

    curl.exe -fL https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/2390/2069.png -o data/terrain-2069.png

Run the three existing regional Python commands from the project root with tools/kigali.json. The compiler samples across the shared DEM pixel boundary using floor for negative offsets. It never edits public/world. The original terrain, roads and footprints there are still checked against the local baseline commits.

### Riding access and geometry conflicts

Where available, bicycle tags take precedence over vehicle and access tags. Explicit no, private, dismount, use_sidepath and motorway corridors are excluded from regional road generation. access.json stores restricted source identifiers and centre segments. The runtime also suppresses matching starts on the archived pilot. It guards a 1.8 m half-width around restricted centrelines, with short end margins so a side road cannot obstruct the public junction. This approximate guard cannot enforce every private parcel, one-way rule or conditional restriction. Verify real-world access separately. OSM 554690139 carries access=no beyond the end of the benchmark segment. The avenue regression follows its original inputs but now checks for a stop at the mapped closure and zero speed with loaded, error-free tiles. The earlier route to the unrestricted test endpoint is superseded.

In the new districts a tree point inside a mapped carriageway is drawn and collided with at the same estimated verge point. Source coordinates remain in the compiled data. A KG 5 Avenue ride identified this conflict near X -431, Z -1545. Golf course, fairway, bunker, tee and water polygons have ordered terrain fills. The civic and garden facade and roof palettes are deterministic approximations using local coordinates and tagged levels. The skyline remains a visual estimate.

### Remera

The east box adds 60 contiguous tiles. The venues.ts generator consumes the OSM rings through architecture.ts and builds the arena and stadium at both geometry detail levels. The stadium enclosure acts as a collision footprint. KG 11 Avenue way 28903340 supplies the two-way test route. The recovered build preserves 400 tiles, 8338 matching edge samples and the original 430.87 m KG 2 Avenue fixture.

### Phase 4.7 static geometry and streaming

The [reference manifest](https://github.com/markldn/bikenyc-offline/blob/main/files/world__manifest-e465507085.json) separates pack and distant data. Its [stream worker](https://github.com/markldn/bikenyc-offline/blob/main/code/core-stream-tile-worker-BUd7sO9_.js) uses typed arrays and includes LOD and tree instance processing. The [pack worker](https://github.com/markldn/bikenyc-offline/blob/main/code/world-pack-worker-CUxpIGwu.js) separates binary work and the [application](https://github.com/markldn/bikenyc-offline/blob/main/code/main-CGLIIyFK.js) includes disposal paths. These observations do not establish its cache limits or performance.

KGRide shares staticMesh.ts between the worker and a development-only Node bake. Buildings, markings, frontage, gardens and collision segments use two geometry variants. Level 1 and 2 share detail geometry. Terrain paint resolution and instanced plants remain runtime choices. Candidate footprint boxes expanded by 36 m reject distant buildings before the existing precise tests. The unchanged shared material and instanced vegetation already amortize setup. A new texture atlas or repeated facade templates would leave the measured footprint search and render queue costs in place.

The worker keeps 50 parsed sources and at most 64 geometry variants, with estimated retention budgets of 24 MiB below 720 CSS pixels and 96 MiB otherwise. Keys include the refined 3 by 3 terrain mask to distinguish coarse neighbors. Accounted bytes cover typed arrays and estimated metadata. They exclude transient copies and engine overhead. Copies transfer ownership without detaching the cached originals. No extra GPU tile cache. The scene keeps at most 25 active tiles, disposing superseded meshes, textures and instances. One scene installation per frame bounds submissions by count. The renderer can still stall on a single large upload.

Six-second speed and heading prediction promotes the next tile. A 12 m moving boundary band retains higher detail across a crossing. A change of centre aborts out-of-window fetches. Completed obsolete results close their bitmap. Synchronous worker generation already in progress can finish before cancellation is handled. Real fetch failures retain the existing retry and landing guard.

Run node tools/bake47.mjs for 42 eastern cells at two levels. The development flag ?bench&baked reads gzip binary packs with aligned JSON metadata followed by contiguous position, normal, color and finish arrays sharing one transferable buffer. The bake refines the fixture before generating meshes. Runtime refinement order can differ. The separate quantized size estimate uses 16-bit local positions, signed byte normals and byte colors and finish indices. It has no rendering path. Disk packs are an experimental persistent cache. No IndexedDB or production pack dependency was introduced given the size, invalidation and terrain-order costs.

### 4.8 | First render and static buffers

Start the module worker concurrently with bootstrap and terminate it if bootstrap rejects. With KHR_parallel_shader_compile, prepare facade and ground materials against scene lighting. Dispose the temporary geometry, texture and material after preparation and a ready render. Browsers without the extension follow the normal render path. Terrain fallback and the landing guard remain. Loading now counts tiles matching requested detail, including swaps.

The worker compacts generated static geometry before cache insertion. Adjacent triangles can reuse two corners only when position, normal, linear color and finish match. Finish IDs 0 through 3 use unnormalized bytes. The optional index uses 16 or 32 bits based on source vertex count. Buffer copies preserve worker ownership during transfer. CPU compaction temporarily allocates extra arrays. No on-disk format, geography, material appearance, resolution or camera changes.

Keep centre-first loading, speed prediction, one installation per frame, cancellation of obsolete fetches and the byte-limited LRU. One installation remains indivisible. A strict millisecond limit would require staged buffer ownership and cancellation before swaps. Current CPU GL timings do not isolate the driver cost, so avoid adding that complexity or adaptive resolution without device traces. A coarse terrain preview is already available during destination changes. No extra preview pack was introduced.

## Phase 5 | City activity

The local compiler joins published endpoints with eligible OSM ways and emits a separate gzip graph. Flags 1, 2, 4 and 8 indicate one-way, roundabout, walking allowed by the filter and explicit sidewalks on both sides. Reversed ways are normalized. Vehicle spawning begins on KG 2. Road, signal and stop locations are sourced. Activity is simulated.

### Phase 5 simulation details

The sidecar holds 10362 matched base segments, 82 stop nodes, 76 crossing nodes, four signal nodes and two mini roundabout nodes inside the existing tile envelope. Read the pinned source and run py tools/activity.py to rebuild. It uses a conservative way class and motor access allowlist. Bicycle restrictions remain enforced separately. Rounded endpoint joins cannot distinguish every grade separation. Turn relations, time-dependent access and directional exceptions for individual vehicle classes are incomplete. Road widths, lane offsets, sidewalk paths and junction priority are estimates.

A lazy fetch on riding builds 100 m buckets and outgoing adjacency. The graph is retained across rides. Failed loads retry after five seconds without blocking cycling. No distant traffic is maintained. Direction follows the source including reversed ways. Estimated lanes use the right normal in east and south coordinates. A seeded generator selects spawns and routes. Results depend on time steps, terrain readiness and adaptive load. Signals near endpoints use estimated alternating 12-second axes. Directed rings use lower speeds and estimated yielding. Local spacing, obstacle probes and braking approximate contact. On overlap the bicycle loses speed and the vehicle is recycled. Vehicles can disappear after a seven-second jam. No crash physics or persistent trips.

Normal density caps moving vehicles at 12, walkers at 17 and parking at six. Light, economy and slow-frame modes cap these at five, six and three. A narrow viewport caps moving vehicles at eight. Approximate civic, garden and commercial zones vary loads. Spawn and update decisions include local distance and terrain checks. Car updates have a soft 3 ms deadline. Pedestrian stepping shares the frame with a 4 ms deadline. Close and far simulation intervals are 25/120 ms for vehicles and 45/150 ms for walkers. Rendering, graph construction and placement can exceed these limits. A fixed population makes pair scans cheap. Two shared instanced meshes use partial attribute uploads, distance-based part omission and page teardown disposal. Overview clears activity, pause freezes it and Off hides it. Audio uses filtered noise in the existing opt-in context. No time-of-day change was adopted, preserving the visual baseline and avoiding extra shadow changes.

## Phase 6 runtime

Static city contracts remain unchanged. Vehicle and walker batches use per-instance coverage. Contact holds vehicles and slows the rider. Compatible graph edges extend a walk through matching endpoints. Routes, stops and priorities remain estimates around mapped infrastructure. Indexing yields every 256 edges once a batch exceeds five ms. Adaptive graphics uses 120-frame windows and asymmetric resolution recovery without changing activity. Reduced motion and audio stay independent.

Production includes the packed activity graph and attribution files. The beta mode selects the committed HTML, and tools/release.py builds a deterministic, content-versioned archive. See [private review](BETA.md).

## Phase 6.7

More map collapses the existing overview without changing the camera or tile contract. RC2 preserves the original scheduler. Vite ignores local evidence and license downloads after a Windows watcher lock. Beta copy includes notice texts. The release script checks tracked data, archive paths, credential patterns and asphalt identity. The unpacker checks all payload hashes before static review.

## 6.9 | Benchmark A

The existing tile compiler and world schema remain unchanged. staticMesh calls venue-specific geometry, KG 17 road and frontage rules and arenaDistrict fixtures. Ground sampling and the existing wall index support estimated rail, post and planter contact. No claim of complete collision coverage. The activity simulation still owns motion. models selects a dynamically loaded Three.js GLB pool near the precinct. Detailed moving vehicles within 85 m, parked within 75 m and near walkers yield to simpler models at distance or on download failure. Retry delay is five seconds. Resources persist for reuse until teardown. See [authoring](ASSET_PIPELINE.md). Developer poses are gated by Vite DEV and bench. The local viewer uses ignored data files and a file picker. Vite excludes public reference folders from production.

## Phase 6.9.1 | Geospatial investigation

[Comparison and coordinate contract](RENDERING_ARCHITECTURE_COMPARISON.md). experiments/geo691/server.mjs uses an isolated loopback Vite transform to connect the current simulation to an optional photo mesh. No production runtime or world schema changes.

## Phase 6.9.2 | Photographic pipeline

The isolated [stereo experiment](RECONSTRUCTION_PIPELINE.md) uses CPU disparity to generate two textured GLBs and a local manifest without world placement. Three.js replaces the coarse asset with the detailed one. There is no production import. Future integration requires verified alignment and independent ground and collision surfaces.

## Phase 6.9.3 | Kigali pilot

[Registry contract](RECONSTRUCTION_ASSET_REGISTRY.md) and [CPU workflow](MULTIVIEW_RECONSTRUCTION.md) remain isolated in experiments/capture693. Production code, source tiles, HUD, transport and gameplay are unchanged. Fixture success does not approve a substitution.

## Phase 6.9.4 | [Intake report](reports/PHASE_6_9_4_REPORT.md)

The private intake was empty. No experimental route, asset loader or collision changes. The procedural shell stays active.
