# KGRide v0.1

## Local milestones
1. Baseline. Existing Vite project installed, built and exercised in desktop and narrow Edge viewports.
2. Compiler. Kimihurura OSM roads and footprints, AWS elevations and Overture POIs compiled into local JSON.
3. First ride. Street camera, touch and keyboard input, hill physics, building collision, HUD, tile loading and two building detail levels implemented.

## Next work
- Check positions and elevations against surveyed points. Add multipolygon courtyards, smooth junctions, sidewalks, road markings and local roof styles.
- Preserve feature provenance and release-specific notices. Validate licenses before public release.
- Move geometry construction into workers, measure frame times on physical mobile hardware and test tile failures and long rides.
- Expand beyond the pilot using regional extracts, tiled roads and terrain, deduplicated building sources and seamless boundary crossings.
- Add custom Kigali landmarks, shadows and cycling animations. Compare ride quality with the Bike NYC reference.
