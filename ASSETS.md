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
