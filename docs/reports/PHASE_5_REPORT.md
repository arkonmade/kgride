# Phase 5 | Traffic, Pedestrians and City Activity

## 1. Executive summary

Phase 5 is implemented locally for owner review. Two concurrent 1801-second rides completed 24.41 km and 137 tile changes without tile errors. Long frames and physical device acceptance remain open.

## 2. Objectives and scope

Introduce road users and ambient activity inside the accepted 25 square kilometres, preserving play, geographical integrity, accessibility and the seven-phase sequence.

## 3. Starting repository state

Started from 33d9b26 with one owner-modified index.html. Verified the reduce ID and byte-identical owner file by comparing SHA-256 before and after. Established baseline before dynamic entities.

## 4. Implementation details

[5.1](PHASE_5_1_REPORT.md) added a KG 2 pilot. [5.2](PHASE_5_2_REPORT.md) enabled eligible roads and behaviour. [5.3](PHASE_5_3_REPORT.md) added walking and waiting. [5.4](PHASE_5_4_REPORT.md) added parking, stop activity, commercial details and synthesized ambience. [5.5](PHASE_5_5_REPORT.md) integrated settings, profiling and endurance.

## 5. Current user-facing capabilities

Search and land, ride with touch or keyboard, look around and pause. Use Pause then City activity to select Off, Light or Normal. Cars, moto taxis, minibuses, buses, parked vehicles and walkers appear locally. Audio requires a gesture. Overview clears street simulation. Settings are session controls.

## 6. Missing functionality

No live traffic, transit schedules, speech, full pedestrian network, time-of-day variation, multiplayer or additional area. Traffic behaviour is illustrative. No physical acceptance yet.

## 7. Product alignment

KG 2 and KN 5 now show recognizable interaction with local street furniture, stop signs and riders. The procedural vehicles and people remain stylized. No claim of visual parity with Bike NYC. KGRide remains independently developed by Arkon Studio.

## 8. Architecture and decisions

See [architecture](../ARCHITECTURE.md) and [provenance](../ASSETS.md). OpenStreetMap supplies matched segments and marker coordinates. An additional 125631-byte sidecar avoids changing 400 geographical tiles. Local adjacency, fixed population limits and two instanced batches bound work. Lanes, timings, estimated walk paths, shop treatments, clothing and traffic volumes are procedural.

## 9. Before and after measurements

KG 2 paired frame p50/p95/p99 in ms went from 16.6/17.8/18.4 Off to 16.6/18.3/19.6 Normal. Calls rose from 95 to 97. Activity CPU p95 was 1.4 ms. The 12 vehicles, 14 pedestrians and four parked cars added roughly 3700 triangles. Remera switching warm tile p95 measured 257.4/262.1 ms Off/Normal. Spawn was 822/940 ms and switching frame p99 166.5/149.8 ms. See [complete comparisons](../PERFORMANCE.md) including the pre-implementation baseline.

## 10. Methodology and hardware limits

Fresh headless Edge runs on loopback at 980 by 600 for matched comparisons. Two concurrent 640 by 400 runs for continuous stress. Median 30-second window frame p95/p99 was 18.4/18.7 ms on both. North covered 11712 m with 72 tile changes and east covered 12699 m with 65. The maximum frame reached 907 ms in both. These are automated results and cannot establish physical-device readiness.

## 11. Passed, failed and unperformed tests

Passed TypeScript, Vite build, geographical checks, KG 2 fixture and access limit, desktop and mobile browser smoke, return trips, junction fixtures, signal and roundabout logic, pedestrian wait and crossing, stop proximity, failed request recovery, destination switching, production preview, audio toggle, five clip decodes and two endurance rides. A targeted browser test observed a crossing near (1990, -176). Failed cold and switching gates. No physical device, listening panel or fresh 400-centre rendering sweep this phase.

## 12. Visual evidence and reproduction

Run npm.cmd run dev and open the [local comparison and recordings](http://127.0.0.1:5173/tools/review5.html). Captures are ignored. See [reproduction and device protocol](../PERFORMANCE.md). The optional bus-stop test camera uses a mapped KN 5 road position. Clips are silent canvas captures.

## 13. Bugs, debt and limitations

Vehicle positions can jump at branching junctions. Conservative spacing can queue opposing traffic. Forced recycling can visibly remove vehicles. Contact slows the bicycle without crash physics. Footpaths use offsets and end at segment boundaries. Marker detection does not guarantee a safe pedestrian route. Point probes cannot exclude every geometry conflict. Both stress tests showed spikes in the same windows. Cause unverified. The older performance debt remains.

## 14. Files created, modified or removed

Created public/activity.bin, src/activity/{graph,index,models,traffic,walk}.ts, tools/activity.py, tools/{activity,validate5,junctions,evidence5,crossing5}.mjs, tools/report5.py, tools/review5.html and six reports. Modified src/main.ts, src/architecture.ts, src/sound.ts, src/style.css, tools/corridor.mjs, tools/profile46.mjs and project docs. No removals. Use git diff --name-status 33d9b26 HEAD for the exact inventory.

## 15. Git checkpoints and working tree

Local checkpoints c9e2657, 1b2929d, eaf7f0a, 1fd25e9 and 361195d. The integrated report is a separate documentation checkpoint. Only owner changes to index.html remain unstaged. No push or deployment.

## 16. Roadmap position

Phases 1 through 3 accepted. Phase 4 conditionally accepted with Downtown deferred. Phase 5 submitted for review. Phase 6 locked.

## 17. Recommended next steps

Review KG 2 clearance, KN 5 stop activity and Remera interactions on desktop and phone. Compare graphics and activity options. Investigate shared stalls on isolated hardware before attributing them to simulation.

## 18. Owner decisions and approvals

Owner acceptance is pending. Require explicit authorization before Phase 6, publishing or pushing. No roadmap reorder or new geographical work is implied.
