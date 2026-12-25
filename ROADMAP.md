# KGRide v0.1

## Local milestones
1. Baseline. Existing Vite project installed, built and exercised in desktop and narrow Edge viewports.
2. Compiler. Kimihurura OSM roads and footprints, AWS elevations and Overture POIs compiled into local JSON.
3. First ride. Street camera, touch and keyboard input, hill physics, building collision, HUD, tile loading and two building detail levels implemented.

## Phase 2
A. Terrain-aligned road surfaces, classified shoulders, sidewalk and curb bands, junction masks and crossing paint.
B. Tagged building use, deterministic facades, roof forms and entrance detail.
C. Sun shadows, sky gradient, tree variation, street furniture.
D. Prioritized terrain surface, road and building tiles, transferable worker buffers, explicit GPU disposal.
E. Smoothed steering, grade pitch and lean, cockpit and substep collision probes.
Road refinement. Raised curb edges and triangle-clipped lane and crossing paint in near tiles.
Peripheral OSM roads retained as background tiles within the existing elevation extent.

## Remaining work before expanding coverage
- Validate on physical mid-range phones and desktop GPUs. Run longer memory tests and network failure simulations.
- Check field positions, road widths and entrances. Handle multi-way junctions, grade separation, courtyards, compounds, signed streets and locally verified materials.
- Improve distant vegetation transitions and LOD hysteresis. Profile worker startup and cache costs.
- Preserve provenance and validate release-specific notices before distribution. Keep work local until approved.
