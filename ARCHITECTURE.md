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
