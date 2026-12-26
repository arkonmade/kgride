# Decision and costs | 6.9.1

**Retain Three.js and test a rights-cleared multi-view corridor.** Use measured meshes near the rider, verified vector data in the distance and procedural fallback where evidence runs out. Request Kigali survey metadata before selecting an imagery vendor. No existing photographic city feed was verified. A geospatial renderer would change delivery, not the underlying observations.

## Measured experiment

[Local comparison](http://127.0.0.1:5191/experiments/geo691/review.html). The photo restores actual perforations, frame rhythm and glazing colour on the upper front. It cannot establish silhouette, height, roof, rear, frontage depth, entrance setbacks or current landscaping. The source banner was excluded by repeating an adjacent clear section. Some lamp and lettering remnants persist. The canopy, doors, shops, crossing, road proportions, stepped pavement edges and vegetation remain the previous approximation. From an oblique angle the edge between the mapped photo and estimated side is visible. No blind recognition trial conducted. Benchmark A stays unaccepted.

## Sizing scenarios, estimates only

Assume one ten-minute visit, decimal MB and GB, an effective 20 Mbps connection, USD 0.08 per GB egress and USD 0.025 per GB-month storage. Rates are planning inputs, not offers. Initial seconds are transfer floors before decode. Visits traverse a local subset whether the city covers 1 or 25 km². Figures exclude base game, requests, cache hits, redundancy, taxes and personnel.

|Increment over gameplay|Initial MB / seconds|GB per 1 / 25 km²|MB per visit|100 / 1000 concurrent average Mbps|Egress USD per 100 / 1000 visits|Engineering effort|
|---|---|---|---|---|---|---|
|A/F enriched vectors|1 / 0.4|0.01 / 0.25|5|6.7 / 67|0.04 / 0.40|1–3 weeks|
|D photographic facade atlases|4 / 1.6|0.2 / 5|30|40 / 400|0.24 / 2.40|3–6 weeks|
|B/D owned multiresolution meshes|10 / 4|2 / 50|120|160 / 1600|0.96 / 9.60|6–12 weeks|
|E splats|25 / 10|8 / 200|300|400 / 4000|2.40 / 24|8–16 weeks|

One 25 km² mesh master delivery copy costs USD 1.25/month at these inputs. At full concurrency all day multiply a ten-minute cohort cost by 144 per day. Capture, raw archives, cleanup and peak bursts dominate uncertainty. Assuming 8 km of frontage per km² and 150 m per block gives about 54 blocks per km² and 1,334 across 25 km². At 1–3 processing person-days per block, USD 200/day assumed, about USD 10,800–32,400 and USD 266,800–800,400 respectively before field costs. Illustrative extrapolation only. Aerial services, permissions and licensed survey access require quotes. The prototype used no paid data.

For B or C with a hosted provider, actual bytes, frame times and charges require a valid local sample and licensing. A theoretical 100 or 1000 single billable Google events fits an unused 1000 monthly allowance. At 10,000 events first-tier arithmetic is USD 54 beyond the allowance. Users and events are different. No Google coverage or product license inferred. Cesium integration pricing requires a quote. A full Cesium port could take 3–6 engineer-months before content work.

For untested options use provisional profiling ceilings of 16.7 ms desktop and 33.3 ms phone, 120 calls and 500k visible triangles per view, 128 MiB mobile texture working set including base assets. For splats measure sorted count and overdraw instead of triangles. These are hypotheses, not measured performance. One uncropped photo alone consumes about 38.7 MiB with mipmaps. Crop and compress cleared facade atlases before scaling. Keep a bounded LRU, dispose obsolete buffers and measure physical device residency before approval.
