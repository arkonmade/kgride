# RC2 | Ready for restricted private testing only

Keep this candidate inside Arkon Studio pending distribution review. No external sharing or public launch. Initial scope is frozen at the existing 25 square kilometres.

|Severity|Open issue and rider impact|Required action|
|---|---|---|
|Critical release blocker|Cold p95 829 ms exceeds 500 ms. Switching p99 133.3 ms exceeds 33.3 ms. Landing and selecting roads can hitch.|Repeat cold launches and switching with hardware presentation traces. Keep loading feedback and existing thresholds.|
|Critical release blocker|Prior near-second pauses and 21.55 s shared interruption. Possible loss of control.|Record OS sleep, scheduling and compositor events against the next long rides. Investigate controls after resume.|
|Critical release blocker|Long-term process/GPU stability, hardware controls, heat and Firefox/Safari compatibility unknown.|Complete [device matrix](DEVICE_TEST_MATRIX.md) and address failures.|
|Critical release blocker|Provider snapshot, derived database availability, elevation rights and ownership evidence incomplete.|Owner must clear each source before distribution. Withhold the whole archive in the meantime.|
|Critical release blocker|No real host security, privacy, cache or rollback validation.|Review [hosting checklist](BETA.md), advisories and headers before any authorized deployment.|
|Major issue requiring owner acceptance|Repetitive facades, simplified venue surroundings, sparse golf landscaping, estimated walkers and junction conflicts. Sound mix, assistive technology and touch ergonomics need human review.|Review mapped locations and ride recordings. Record remaining compromises explicitly.|
|Major issue requiring owner acceptance|Owner shell differs from committed beta HTML.|Review both shells. Any replacement requires rebuilding and retesting.|
|Minor known limitation|Truncated minimap names, short-screen scrolling, 547 kB Three module warning.|Monitor legibility and transfer size.|
|Deferred feature|Downtown, Nyamirambo, Kanombe and other expansion, multiplayer, accounts, racing, live traffic/weather, native apps and monetization.|Excluded from initial release. Phase 7 locked.|

## Asset distribution clearance

464 ZIP members including release.json. Inventory is the manifest of 463 payload hashes. All 449 city/world files plus activity.bin match original payloads. Unchanged worker, Three and asphalt. Six bundled assets comprise four JS files, CSS and the registered JPEG. Remaining files are the committed HTML build, credits, Three license, three data licenses and Foursquare notice. No external models or reference photographs. Static scan found no configured local host literals, Windows home paths or tested credential signatures. This does not prove absence of all private information.

- Project code, generated geometry and synthesized audio are attributed to Arkon Studio per [register](ASSETS.md). Confirm chain of ownership. Three and GLTFLoader ship with MIT terms. [Poly Haven](https://polyhaven.com/license) asphalt matches the registered CC0 digest.
- [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) supply transformed geometry. Preserve attribution, ODbL and the required access to adapted databases. Verify the actual offer and distribution mechanism before publication.
- [Overture attribution](https://docs.overturemaps.org/attribution/) checked against seven providers in city/sources.json. CDLA, Apache, AllThePlaces CC0, [Foursquare notice](https://opensource.foursquare.com/places-notice-txt/) and transformations recorded in CREDITS.md. Verify the 2024 attribution versus current 2026 provider notice for the pinned release. Preserve both.
- [Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) and [Copernicus](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) credits retained. Verify exact underlying elevation products and redistribution conditions. No known prohibited asset identified. Replace or exclude any denied source before distribution.
