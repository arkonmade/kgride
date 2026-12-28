## Boundary-adjusted result | Use for gameplay

The initial cross-section report below covers source tile extent. Applying the live inside() function from city.ts removes the outer 20 m margin. Eight building overlaps belong to this excluded strip, including the KK 697 point. The live browser ignored that out-of-bounds URL and loaded the default KG 2 start. KG 295 Street at (2904.673214,-1549.496429) correctly reported Building and disabled landing. See [browser evidence](http://127.0.0.1:5173/data/KG295.png).

| Mutually exclusive centreline classification | Samples |
|---|---:|
| Outside playable inset | 3,248 |
| Access restriction | 2,506 |
| Clear in tested static layers | 190,221 |
| Other physical conflict | 449 |
| Total | 196,424 |

Of 449 physical conflicts, 207 are on roads at least 4 m wide. 110 have a static lateral candidate. 97 lack one (95 buildings, 2 barriers). Ten are on KG 295 and 87 are unnamed. Narrow roads account for 242 building hits (17 with offsets and 225 without). These are sampled positions, not blocked road counts. The centreline itself remains obstructed. Live body clearance, generated scenery and road selection can reject a static candidate. Inspect data/rcA-road.json playArea and edgeCases separately from raw conflicts.

---

## Cross-section review from 688caa0

The same 196,424 samples contain 2,963 distinct centreline conflicts. The access count of 2,506 includes five simultaneous building hits. Of the other 457, 415 hit buildings and 42 hit barriers. Zero touch a resolved source tree.

| Road sample | Clear lateral alternative | No clear alternative |
|---|---:|---:|
| Building, width at least 4 m | 70 | 97 |
| Wall or fence, width at least 4 m | 40 | 2 |
| Building, narrower than 4 m | 17 | 231 |

Aerial road selection requires at least four metres. Of 209 eligible conflicts, 110 have a candidate on the same road and 99 remain blocked in the static survey. Narrow roads remain ineligible even if an offset exists. These are sampled points, not counts of impassable routes. Offsets move the starting position only. The geometry, property boundaries and access restrictions remain intact.

Run `node tools/roadAudit.mjs` to reproduce data/rcA-road.json with category, issue, name, yaw and candidate for each conflict. Starting at the projected point, test both sides every 25 cm up to half the mapped width minus 55 cm. Check 40 cm ahead and behind. Unloaded terrain, landmarks, map edges and access restrictions do not qualify for this adjustment. The static scan excludes additional rendered objects and vehicle-specific body checks. The live browser must revalidate. KG 609 Street at (976.46475,573.16775) passed a browser landing and departure via `node tools/testLanding.mjs`. KK 697 Street at (265.585,1482.3575) remains a building conflict requiring source investigation.

---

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
