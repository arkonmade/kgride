## Hatchback | Arkon Studio

Original procedural design in src/exterior.ts and src/dashboard.ts. Painted body, driver, articulated steering, wheels and interior use local Three.js geometry. Engine audio reuses the existing synthesized powered-vehicle layer. No external models, imagery, recordings or new licensing obligations. Private browser captures remain under ignored data/.

---

## Find Me

No new third-party files or licences. Existing terrain relief, mapped footprints and barrier segments drive the server arena. Vehicles and map artwork reuse existing rendering. UI shapes and labels are original. Test media stays local outside the production build.

---

## Phase 2.1 additions

Original code-generated gloves, jointed forearms, crank links, wheel accents, jersey details, practice cone and UI markers. Existing Arkon Studio geometry reused for guests. No new models, private imagery or third-party artwork. Local evidence stays in ignored data/.

---

# Pivot asset record

The player bicycle, motorcycle, rider apparel, helmets, cockpit changes and their preview images are original Arkon Studio project geometry built locally in src/exterior.ts and src/cockpit.ts using Three.js under the existing MIT notice. Project use only. Sound remains synthesized locally. No purchased or external player models. Existing OSM, Overture, terrain, asphalt and fleet notices below still apply. Historical research assets are excluded from the game.

---

## Pre-pivot reference | Historical context only

# KGRide asset register

| Source and credit | Terms | Use |
|---|---|---|
| [Asphalt 02](https://polyhaven.com/a/asphalt_02), Rob Tuytel, Poly Haven. [Original 1K diffuse JPEG](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/asphalt_02/asphalt_02_diff_1k.jpg) | [CC0](https://polyhaven.com/license), voluntary credit | src/asphalt_02.jpg, repeating road surface. 731707 bytes, SHA256 1AA5CE99F58A625C71D48CFC3E68B65CA85CCB00F39E045C0A928608A0EA25ED |
| Arkon Studio, src/ | Project-owned, no third-party model | Generated palms, shrubs, architecture, cockpit, surface patterns and street furniture |
| [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) | ODbL 1.0 | Street alignment, building outlines and available tags, mapped trees |
| [Overture Maps Foundation Places](https://docs.overturemaps.org/attribution/), 2026-12-16.0 | Meta and Overture CDLA-Permissive-2.0, AllThePlaces CC0-1.0, Foursquare Apache-2.0 | Place labels. Retain provider notices and check release requirements before distribution |
| [Terrain Tiles via AWS](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), Terrarium 12/2390/2070 | Source dependent, including SRTM and GMTED2010 courtesy USGS | Local relief. Preserve applicable upstream notices |
| Copernicus DEM GLO-30 S02 E030 | Copernicus DEM terms and adaptation notice in [architecture](ARCHITECTURE.md) | Derived distant skyline |
| [Three.js](https://github.com/mrdoob/three.js/blob/dev/LICENSE), Three.js authors | MIT, retain license | Renderer and geometry utilities |

## Reference material only

Owner-supplied Google Maps screenshots and video of KN 5 Road and RN3 plus kcc.jpg informed curb contrast, paint, paving, palms and glazed facades. Redistribution rights are unverified. Keep these files local and outside builds. They do not establish exact KG 2 Avenue features. Bike NYC is a benchmark only. No code or media was imported from it.

## Phase 3 landmark audit

The pilot contains the named OSM footprints of the embassies of T\u00fcrkiye and Qatar, The Nest and Switch. Overture also places the Turkish Embassy at X -93.14, Z 25.99 within its named footprint in -1_0. This is the first registry entry. The existing OSM building supplies collision. Arkon Studio generated the rooftop mast, emblem texture and folded flag in landmarks.ts. Mast position, dimensions and facade styling are illustrative. No third-party model is bundled. Other labels such as Rwanda Arts Initiative lack matching named footprints in the enriched tiles. Neither the Convention Centre nor a stadium was established by this audit as a valid pilot placement.

Phase 3 cockpit fittings, map drawing and filtered wind, chain and foliage sounds are generated locally by Arkon Studio. No third-party recordings, external map tiles or music are used. The optional GLTFLoader ships under the Three.js MIT license.

## Phase 4 connected layer

- [Geofabrik Rwanda, 2026-12-24](https://download.geofabrik.de/africa/rwanda/rwanda-261224.osm.pbf), OpenStreetMap contributors, ODbL 1.0. Header timestamp 2026-12-24T21:21:14Z. Version and SHA-256 are recorded in public/city/sources.json. Retain the database attribution and applicable redistribution terms.
- [Overture Places PMTiles, 2026-12-16.0](https://overturemaps-extras-us-west-2.s3.us-west-2.amazonaws.com/tiles/2026-12-16.0/places.pmtiles). The new records include AllThePlaces under CC0-1.0, Foursquare under Apache-2.0 and Meta, Microsoft, Overture and Uberall under CDLA-Permissive-2.0. Retain source credits and audit upstream notices before any distribution.
- AWS Terrarium 12/2390/2070 covers every sampled grid point. The earlier attribution and Copernicus skyline notice remain applicable. No external model or new paid service is involved.
- [Convention Centre grounds](https://www.openstreetmap.org/way/436905503) contain [the circular building](https://www.openstreetmap.org/way/454634582). Five levels, glass material and round roof are tagged. Its footprint spans X 1069.95 to 1133.48 and Z -71.49 to -8.41. The Overture centre point is (1099.90, -40.40). Arkon Studio generated an estimated 20 m crown above the body with procedural metallic rings. The body and roof share the owning tile's elevation and LOD.
- [Kigali Heights](https://www.openstreetmap.org/way/472371264) supplies a named commercial outline, five levels and flat roof. Overture places it at (968.00, -227.73). The stepped glazing, fins, floor heights, colors and roof treatment are illustrative. No claim is made that entrances or private access are surveyed.

## Phase 4.6 | Northern coverage

The same pinned Geofabrik 2026-12-24 and Overture Places 2026-12-16.0 sources supply the added features. Source IDs, dataset credits and the two terrain SHA-256 values are recorded in public/city/sources.json. The additional [Terrarium tile](https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/2390/2069.png) is subject to the same source-specific terrain notices as 12/2390/2070. Preserve the upstream attribution links above.

[OSM way 214643896](https://www.openstreetmap.org/way/214643896) supplies the Kigali Golf Club footprint and [106464594](https://www.openstreetmap.org/way/106464594) supplies Nyarutarama Golf Lake. Overture places Kigali Golf Club at (1222.84, -2074.99) and Kigali Golf Resort and Villas at (1127.95, -2048.91). Land-use colors, inferred verge trees, facade styles and district labels are Arkon Studio estimates. [KG 5 Avenue way 1086207291](https://www.openstreetmap.org/way/1086207291) is the source for the northern ride fixture. [Way 554690139](https://www.openstreetmap.org/way/554690139) is the access-restricted section of KG 2 Avenue.

### Remera sources

[OSM 715821982](https://www.openstreetmap.org/way/715821982) supplies BK Arena's building footprint. [OSM 1231375013](https://www.openstreetmap.org/way/1231375013) is the stadium outline. Overture anchors are (3508.06, -199.87) and (3389.29, 2.87) respectively. The expanded Places records also include OpenTravel under CDLA-Permissive-2.0. Arkon Studio created the estimated seating, heights, roof, lattice, colors and field. These are illustrative and no external model was imported.

### Phase 4.7 experiments

No third-party assets or geographical changes. The optional binary packs in ignored data/baked are local Arkon Studio derivatives of the same attributed tile inputs. They inherit the underlying geographical obligations. Regenerate after source or generator changes and keep them out of distribution. Comparison images are local simulator captures. The [Bike NYC offline repository](https://github.com/markldn/bikenyc-offline) was used for architectural study only.

## Phase 5 | City activity

Original Arkon Studio box and cylinder vehicle components. public/activity.bin derives from the same ODbL OpenStreetMap contributors extract dated 2026-12-24. Regenerate with py tools/activity.py after tools/extract.py. Retain source attribution and ODbL terms. Colors and vehicle dimensions are estimates.

### Phase 5.3 to 5.5

Arkon Studio created the articulated pedestrian parts, bus-stop signs, awnings, vehicle variants and synthetic air, moto, motor and crowd effects in code. No external media, paid APIs or model dependencies. Source graph features retain OSM way or node IDs. Bus stop and crossing markers are mapped where present. Lane placement, clothing, sound, parking, phase timing, bus and taxi movements, building colors and shop canopies are estimates. No claim of actual transit schedules, congestion or storefront identity. Review clips and screenshots are local test artifacts.

## Phase 6 visual standards

Arkon Studio authored the procedural 32 by 32 contact mask, new trim, canopy, gate, venue entrance, planted verge, rider and vehicle variations in source. Intended for KGRide under project ownership. No external media or additional license obligations. Materials, scale details, facade types and illumination are visual estimates. DEM, footprints, mapped stop positions and road alignments retain their existing attribution. Capture comparison uses identical camera fixtures with revised lighting.

## Beta candidate

The archive includes this register and THREE-LICENSE.txt. Confirm provider notices and derivative data distribution terms before publication. Skyline adaptation notice follows.

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

## RC2 distribution audit

The same 400 tiles, world and city metadata, bootstrap and activity graph are retained. See city/sources.json for provider IDs and hashes. OSM contributors supply adapted geometry and road rules under ODbL 1.0. Overture Places names and positions were selected and projected by Arkon Studio. Data providers in the local license table are Meta, Microsoft, OpenTravel, Overture and Uberall (CDLA Permissive 2.0), AllThePlaces (CC0) and Foursquare (Apache 2.0). Derived place records differ from upstream. Foursquare data copyright 2024 Foursquare Labs, Inc. All rights reserved. Overture transformed it to its schema. NOTICE.txt includes the [current provider notice](https://opensource.foursquare.com/places-notice-txt/) dated 2026 and a KGRide change statement. Retain both notices and verify the pinned release. The archive contains [Apache](https://www.apache.org/licenses/LICENSE-2.0.txt), [CDLA](https://cdla.dev/permissive-2-0/) and [ODbL](https://opendatacommons.org/licenses/odbl/1-0/) texts alongside the Three.js MIT license. CDLA and ODbL copies come from SPDX license-list-data. Public clearance remains pending confirmation of snapshot-specific provider notices, derived database access, elevation sources and project ownership. No external reference imagery or external vehicle models in the package.

## Phase 6.8 | Internal distribution decision

Both archives use the same geography. The RC2 notices remain unchanged. The companion adds this audit. File hashes identify inputs, not permission. Preserve the entire credits set, source IDs and visible credits when testing.

|Production component and source|Permission and required action|Remaining review|
|---|---|---|
|Arkon Studio application, procedural content, generated sound, CSS and worker|Internal use under project control. Keep studio credit. No imported reference models, music or fonts identified.|Confirm contributor ownership and authority for external release.|
|Three.js and GLTFLoader|MIT permits redistribution with copyright and license. THREE-LICENSE.txt included.|Check against installed package when upgrading.|
|Poly Haven Asphalt 02|CC0 permits reuse and redistribution. Maintain voluntary named credit above. Registered source hash rechecked.|No further restriction identified for this JPEG.|
|Geofabrik OSM roads, footprint and activity derivatives|[ODbL sections 4.2 to 4.6](https://opendatacommons.org/licenses/odbl/1-0/). Retain contributor attribution, ODbL text and database rights. Provide recipients a free machine-readable derivative or compliant change set when required.|Confirm database boundaries, reusable access mechanism and share-alike handling of combined records before any external access. A private preview alone cannot settle these obligations.|
|Overture Places|[Provider list](https://docs.overturemaps.org/attribution/). [CDLA 2.0 section 2.1](https://cdla.dev/permissive-2-0/) permits sharing with license text. CC0 and Apache records retain credits above. Apache changes and [Foursquare notice](https://opensource.foursquare.com/places-notice-txt/) included.|Validate notice versions for the pinned snapshot and keep all provider notices.|
|Terrarium elevation samples|[Upstream credits](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) depend on underlying terrain sources. Keep provider credits.|Verify exact tile lineage and redistribution conditions. AWS availability alone grants no blanket clearance.|
|Copernicus GLO-30 derived skyline|Keep the adaptation notice above and confirm the applicable [product terms](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM).|Check original acquisition terms and rights for the derived horizon before release.|

Local central.osm.pbf, terrain.png and terrain-2069.png match the three hashes in city/sources.json. The separate rwanda.osm.pbf is not the pinned central input. No identified prohibited payload requires immediate removal from internal builds. Withhold external distribution pending owner and legal review. If rights are denied, replace or exclude the affected layer in the compiler and repeat geography and release validation.

## 6.9 | Benchmark A provenance

|Work|Source and use|Rights and disposition|
|---|---|---|
|Arena, stadium, shop modules, metalwork, street props, cockpit and shader variations|Arkon Studio original TypeScript over existing attributed mapped inputs|Internal project assets. Keep existing geographical notices. Plain names identify places. No extracted brand graphics. Review likeness, architecture and signage before distribution.|
|precinct.glb, SHA256 43C8FCC4672075AC4A7B33B2CC05BFFFB89832C06961B9308705049DD4DAD589|Original tools/buildFleet.mjs, six vehicle variants including moto and passenger, three skinned walkers. Clothing and paint are illustrative.|Arkon Studio project use. No external model license granted or required for original meshes. Three.js exporter, loader and skeleton helpers under existing MIT notice. No embedded photography.|
|Existing Asphalt 02|Reuse of credited Poly Haven JPEG above|CC0. Retain credit.|
|Owner's 15 local kg-review-images files|Review only. Includes historical Google Street View and game captures. Other photographers, licenses or dates not established.|No republication permission assumed. Ignored by Git, omitted from dist. Select locally for comparison. No texture sampling or tracing.|
|Game captures and video|Generated locally from simulator, stored under data|Private review only. Retain underlying notices and review rights before sharing.|

Visual references only. [Yazgan](https://www.yazgandesign.com/kigali-arena) for screen, glass and canopy, [ENR](https://www.enr.com/articles/50102-award-of-merit-sportsentertainment-kigali-arena) for Imigongo context, [renovation announcement](https://www.mininfra.gov.rw/updates/news-details/he-president-kagame-inaugurates-renovated-amahoro-stadium-pledges-continued-investment-in-sports-infrastructure-1) and [government album](https://www.flickr.com/photos/govrw/albums/72177720321637267/) for the stadium. No third-party reference files incorporated. See [asset pipeline](ASSET_PIPELINE.md) and [comparators](VISUAL_GAP_ASSESSMENT.md).

## Phase 6.9.1 | Geospatial investigation

[BK ARENA (ENTERTAINMENT HOUSE)](https://commons.wikimedia.org/wiki/File:BK_ARENA%28ENTERTAINMENT_HOUSE%29.jpg), Igiraneza Divine, 28 April 2026, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), voluntary credit. Original JPEG 1849030 bytes SHA256 E8BDA7338A6D21F2CC67D4676640487E19DB91BABFC3682A60780F06E4DAD7CA at ignored data/bk691.jpg. UV bands and partial repetition on estimated mesh. No Google imagery used. Separate third-party rights review before release. [Source audit](GEOSPATIAL_DATA_AUDIT.md) records OSM and Overture Buildings samples. No new city data distributed.

## Phase 6.9.2 | Photographic pipeline

[Art Institute of Chicago Lion Statue (parallel stereo pair)](https://commons.wikimedia.org/wiki/File:Art_Institute_of_Chicago_Lion_Statue_(parallel_stereo_pair).jpg) by Kim Scarborough, [CC BY-SA 3.0 US](https://creativecommons.org/licenses/by-sa/3.0/us/). Original SHA256 CFD60AD6707DE86A979433F04FC615CEF1F95EE4F136E8491352B070584C575B. Local data/capture692 contains split-view derived depth, interpolated geometry, JPEG-textured GLBs and captures under the same license. Credit creator, source, adaptation and license and retain share-alike on adaptations. No endorsement. Generated assets and source excluded from Git and production. [OpenCV](https://opencv.org/license/) CPU wheel for local processing only. No DANS data imported.

## Phase 6.9.3 | Kigali pilot

[Drone Building Scans](https://huggingface.co/datasets/Matt1up/drone-building-scans) by [Matt1up](https://github.com/Matt1Up/drone-building-scans-dataset), CC BY 4.0 [license](https://creativecommons.org/licenses/by/4.0/), revision fde325fbd1d3636ffcf5d48aedc24cdbfc9a630f. Shingle-roof images 0101–0112 and 0371–0379, 16 August 2026 EXIF, Minnesota. Subset, reduced resolution, undistortion, own camera solution, depth, textured GLBs and screenshots. Preserve creator, links and changes. Local quality reports record file hashes. Source images and generated models ignored, absent from production. One published sidecar informed subset selection. No provider poses used in the solve.

Chicago optimized adaptation retains Kim Scarborough attribution and CC BY-SA 3.0 US terms above. [Meshoptimizer](https://github.com/zeux/meshoptimizer) 0.22 under MIT from the local dependency tree. Keep notices if shipping. PyCOLMAP 3.13 CPU wheel, OpenCV, NumPy and Pillow are local tools only. No private Kigali photos, survey payloads or DANS data included.

## Phase 6.9.4 | [Intake report](reports/PHASE_6_9_4_REPORT.md)

No new images, rights records or derived assets received. Keep originals and location metadata outside Git and releases. Institutional drafts remain unsent.
