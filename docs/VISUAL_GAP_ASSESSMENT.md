# Visual gap assessment | 6.9

The owner rejected the street experience at c57e8a9. Subjective ratings out of ten follow.

|Aerial|Street|Identity|Landmarks|Cycling|Traffic|Pedestrians|UI/navigation|Loading|Mobile|Overall|Core street|
|---|---|---|---|---|---|---|---|---|---|---|---|
|9|1|1|3|2|1|1|8|9|8|4.3|1.5|

Physical acceptance is incomplete. These scores describe the previous build.

## Evidence and diagnosis

Reviewed the 15 local images, matched game captures, source, recording workflow and model turntables. The supplied kgride-bkarena-amahorostadium-places.webp shows a blank perimeter, striped drum and evenly spaced trees masking the entrance. bkarena-amahoro-real.webp shows a wider forecourt, layered transparent facade, canopy, kerbs and street activity. The opposite view has smaller storefronts, shade and utilities. August 2022 predates the renovated stadium. kglife-kcc-place.webp shows interchangeable panel blocks, a rounded distant dome and a toy motorbike. The KN 5 references show a stepped shell, differently proportioned office wings, planted verges and a complex junction. B remains untouched.

|Cause|Observed mechanism|Response and remaining gap|
|---|---|---|
|Missing evidence|Polygons lack bay counts, glass specification, entry levels, surveyed heights and tenant records.|Request current measurements. Generic estimated storeys and roofs still dominate secondary buildings.|
|Interpretation|Road centreline width drives striping, sidewalks and entrances. A traffic separator cannot be inferred reliably. Terrain follows a grid across hard surfaces.|Retain mapped access and 7 m compiled section. New edge treatment still shows stepped joins and uneven paving. No verified island outline.|
|Procedural rules|Uniform extrusion, painted windows, generic roof caps and frontage walls obscure landmark silhouettes. Same tree rhythm on every lot.|Dedicated facade layers, commercial bays, gaps and beds. Background repetition and scale transitions remain obvious.|
|Asset quality|Legacy aggregated boxes have no readable wheel, cabin or anatomy at arm's length.|Lofted vehicles, helmeted occupants and skinned walkers. Faces, hands, rigid riders, hair and gait still stylized.|
|Rendering|Flat triangle normals, repeated UVs, limited contact shadows and unlit-looking glazing flatten depth. Sky gradient, fog and sunlight cannot supply missing geometry.|Paving grain and glazing variation help. False reflections, unweathered surfaces, sparse ground cover and abrupt shadow cutoff remain.|
|Performance choices|Batching and distance cutoffs suppress relief, articulated motion and facade detail. Coarse stadium dominates some views.|Add near geometry and pooled assets. LOD changes and simple fallbacks visible. More triangles and slower startup. No evidence for changing engines.|

## Riding and references

The fixed bicycle perspective puts grips, verge and near actors in the highest scrutiny zone. A wide lens shrinks distant buildings. Added grip texture, levers and speed feedback. Steering, braking, acceleration, climbing, descent, lean, terrain sampling, generated sound and traffic logic are unchanged. The scripted ride exercises forward motion and corrective steering. It cannot separate control feel from visual dissatisfaction. Have riders compare coasting, hard braking, a hill start, a slow turn and a pass with audio on and off. Check camera discomfort and collisions independently.

[Bike NYC](https://bikenyc.netlify.app/) and its [offline inventory](https://github.com/markldn/bikenyc-offline) suggest separating packed world data, workers, material palettes and reusable street assets. The inventory alone does not establish its shading algorithms. [Addis](https://addis.agentinterface.dev/) uses recognizable taxi silhouettes, roof hardware, trim, street signs and transit infrastructure to convey place. Use locally grounded equivalents. Neither project supplied implementation or assets.

## Phase 6.9.1 | Geospatial investigation

The [comparison](REAL_WORLD_RECONSTRUCTION_OPTIONS.md) shows the upper facade gains real texture but retains estimated proportions and baked reflections. The owner rejected manual illustration as the primary strategy. Test rights-cleared multi-view geometry before expanding. No owner scores assigned.
