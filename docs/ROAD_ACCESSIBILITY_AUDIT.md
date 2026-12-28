# Road accessibility survey

Run `node tools/roadAudit.mjs` from the repository root with the local data directory present. The tool follows city.json region precedence, visits 400 unique tiles, deduplicates identical road tuples and samples 17,028 tuples at intervals up to two metres. A 20 m spatial index tests 196,424 in-bound centreline samples. See data/rcA-road.json for all matching X,Z coordinates in local metres. Categories can overlap.

| Cause | Samples | Reproduction |
|---|---:|---|
| Mapped restrictions | 2,506 | Approach (146.56,337.32) eastbound on KG 2, way 554690139 |
| Building clearance | 420 | (-498.665,309.025) |
| Mapped barrier spans | 42 | (140.307,-123.697) |
| Raw tree / resolved tree | 1 / 0 | KG 5 Avenue (-430.981,-1545.420) |

Raw coordinates are a source comparison, not the old rendered baseline. The previous placement rule already moved some trees in expansion areas. The new rule tests both sides against nearby roads and applies across all regions. 47 tree positions changed relative to source, none omitted. Nine gate spans were open in the mapped input traversal. Neither count establishes unique properties or physical gate status. Source data is unchanged.

Run `npm run dev -- --host 127.0.0.1` then `node tools/testRoadRecovery.mjs`. Open /?bench&collisions on the Vite server. Use window.rideTest.visit(x,z,yaw) in the development console. Gold minimap dots indicate restrictions, violet missing detail and red other solids within about 24 m. Sampling every two metres can miss thin walls. The overlay is disabled in rooms and production.

Road graph snapping is not a continuous movement constraint. Landing and vehicle dimensions need separate checks. Shared relief edges passed 8,338 samples and tile failure recovery was observed. Neither excludes local grade or terrain defects. Unloaded detail, world bounds and the room radius independently stop travel. AI contact now slows rather than locks the motorcycle. The survey excludes transient AI, generated walls, poles and landmarks. It cannot prove route connectivity, clearance in each lane or the validity of an overlap. Inspect flagged approaches from both directions with both vehicles before removing any solid.
