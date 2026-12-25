# Kimihurura vertical slice

## Offline compiler
Run tools/places.py before tools/compile.py. The first uses HTTP byte ranges on the [Overture PMTiles archive](https://docs.overturemaps.org/examples/overture-tiles/) for Places release 2026-12-16.0. The second reads OSM XML bounded by 30.077 to 30.091 E and 1.962 to 1.948 S and decodes AWS Terrarium tile 12/2390/2070. RGB altitude in metres is 256R + G + B/256 − 32768. The approximately 38 m source is resampled bilinearly to 25 m. This cannot resolve curbs or street-level gradients accurately.

Origin is 30.084 E, 1.955 S. East is +X, up +Y, south +Z in metres. Local scale is 111255 m/degree longitude and 110575 m/degree latitude. The map.json payload contains a row-major 121 × 121 elevation grid from −1500 to 1500, road segments with width and name, trees, place labels and spawn [x,z,yaw]. Building files use floor(x/250)_floor(z/250).json by mean vertex position. Records contain an exterior ring, height and deterministic style seed. Only closed building ways are supported. Heights fall back to levels or seeded estimates.

## Runtime
Vite serves precompiled JSON. No live API keys or network map queries are needed. src/world.ts samples the same triangles as the terrain mesh for physics. Road strips follow the ground. Buildings use triangulated roofs and procedural walls. A worker fetches and parses up to a 5 × 5 neighborhood. The central 3 × 3 has facade detail and polygon collision. Leaving tiles release geometry. Mesh generation still runs on the main thread.

src/main.ts integrates pedaling, braking, rolling resistance, quadratic drag and gravity with a capped time step. Steering is allowed at rest for recovery. Riding stops at ±730 m on either axis, inside buildings or before entering unloaded tiles. Reset returns to KG 2 Avenue. Vegetation is decorative. Roadside planting, colors, windows, widths and some heights are artistic estimates.

## Data credits
- [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. Keep OSM-derived data under ODbL and make the corresponding data available when distributing.
- [Overture Maps Foundation Places](https://docs.overturemaps.org/attribution/), including Meta. Preserve source notices and review the release licenses before distribution.
- [AWS Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), Mapzen and contributing elevation providers including NASA SRTM. Review regional credits before release.
