## Hold public release

Use [update 02](reports/KGRIDE_1_0_RELEASE_CANDIDATE_UPDATE_02.md) for current gate status. The ZIP is a local review build only.

---

## Current decision | Hold

[Release update 01](reports/KGRIDE_1_0_RELEASE_CANDIDATE_UPDATE_01.md) supersedes the previous local assessment. Three vehicles and the road recovery work are locally playable. Production gates remain open.

---

## KGRide 1.0 decision

Hold public release. The road recovery milestone covers part of A. No persistent economy, complete mode suite, production deployment, operational support or release qualification. [Programme](PRODUCTION_PROGRAMME.md) and [assessment](reports/KGRIDE_1_0_RELEASE_CANDIDATE_REPORT.md).

---

## Revision requested

Owner connection failed before the new gameplay review. The missing local service was reproduced and recovered. [Diagnostics](MULTIPLAYER_CONNECTIVITY_REGRESSION.md). A separate-device retest, human Find Me evaluation and stable performance remain open. No release or advancement.

---

## Local review only

Owner-reported two-device Free Roam passed. Competition, sustained performance and gameplay enjoyment need human review. See [current results](FIND_ME_TEST_RESULTS.md). No public release or later roadmap work approved. Older assessments follow.

---

## Phase 2.2 | Hold

No shipping authorization. [Windows and phone retest](MULTIPLAYER_DISCOVERY.md) required. Same-host browsers and emulated phones cannot resolve physical Wi-Fi access, thermal limits, real guest understanding or enjoyment. Confirm room identity, mutual visibility, two-action location and actual following. Record any startup and high-density delays. Keep the local room service on a trusted private network only.

---

## Phase 2.1 hold

Phase 1 cleanup pending. Initial Phase 2 demonstration rejected. New controls and private room experiment pending owner review. Validate phone controls, load variability, busy-road camera clearance and social play. Local HTTP prototype restricted to trusted tests. No release authorization.

---

# Current gate | Local review only

Owner acceptance of cleanup and limited two-vehicle gameplay pending. No photographic benchmark required. Existing release packages predate this pivot. No new distribution authorized. Test physical touch devices, camera clearance and cold starts. Public testing requires future multiplayer validation, privacy, abuse handling and owner approval.

---

## Pre-pivot reference | Historical context only

# Phase 6.9 | Visual hold

The owner rejected street quality. Public beta preparation is suspended. No distribution or Phase 7 approval. [Benchmark A review](VERTICAL_SLICE_ACCEPTANCE.md) is pending. The record below applies to the historical candidate only. RC2 and the private diagnostic archive remain frozen. A GLB build uses a separate benchmark-a package name if packaged locally.

# RC2 | Ready for restricted private testing only

Keep this candidate inside Arkon Studio pending distribution review. No external sharing or public launch. Initial scope is frozen at the existing 25 square kilometres.

|Severity|Open issue and rider impact|Required action|
|---|---|---|
|Critical public-release blocker|Cold p95 829 ms exceeds 500 ms. Switching p99 133.3 ms exceeds 33.3 ms. Landing and selecting roads can hitch.|Repeat cold launches and switching with hardware presentation traces. Keep loading feedback and existing thresholds.|
|Critical public-release blocker|Prior near-second pauses and 21.55 s shared interruption. Possible loss of control.|Record OS sleep, scheduling and compositor events against the next long rides. Investigate controls after resume.|
|Critical public-release blocker|Long-term process/GPU stability, hardware controls, heat and Firefox/Safari compatibility unknown.|Complete [device matrix](DEVICE_TEST_MATRIX.md) and address failures.|
|Critical public-release blocker|Provider snapshot, derived database availability, elevation rights and ownership evidence incomplete.|Owner must clear each source before distribution. Withhold the whole archive in the meantime.|
|Critical public-release blocker|No real host security, privacy, cache or rollback validation.|Review [hosting checklist](BETA.md), advisories and headers before any authorized deployment.|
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

## Phase 6.8 decision

**Ready for restricted private testing only.** Public release is blocked pending physical-device results, asset distribution clearance and the critical performance and host gates above. Internal use only on trusted devices. See [observations](PRIVATE_BETA_RESULTS.md), [source review](ASSETS.md) and [physical matrix](DEVICE_TEST_MATRIX.md).

Major issue requiring owner acceptance includes the lack of real tester feedback. Minor known limitations include HTTP clipboard restrictions, optional diagnostics requiring a successful launch and approximate sampled peaks. Approved remote access remains deferred. A fast local reload cannot close a cold or switching gate. Record owner decisions separately from technical results.

## Phase 6.9.1 | Geospatial investigation

The photo experiment is local only. No packaging or distribution authorization. Pending rights, field validation, memory, performance and recognition gates. Public beta preparation suspended and Phase 7 locked.

## Phase 6.9.2 | Photographic pipeline

The external stereo demonstration is an isolated engineering test. No Kigali recognition result, deployment authorization or update to frozen archives. Require approval of capture rights, physical tests and actual scene recognition before reconsidering the visual hold.

## Phase 6.9.3 | Kigali pilot

External sample and reconstructed assets are excluded from production. The registry is a test adapter. Actual Kigali reference validation, data rights and physical device checks remain pending. No new release, deployment or commercial launch.

## Phase 6.9.4 | [Intake report](reports/PHASE_6_9_4_REPORT.md)

No photographic acceptance evidence. Retain the release hold until the owner reviews a geographically validated playable comparison.
