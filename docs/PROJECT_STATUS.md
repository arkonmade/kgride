## Verified locally | Room access and welcome

[Development record](reports/KGRIDE_ROOM_AND_WELCOME.md). Free Roam now follows city bounds. Bicycle and third-person defaults, BK Arena meeting road and refreshed opening controls passed local Edge checks on port 4183. Physical LAN validation remains open. RC1 remains on hold.

---

## Current state | Local review only

Clearance afde15f, competitive modes 9afef63, local profiles and progression cb71c28, UI, support and review package 8f6c7c0. Eight packages touched. RC1 remains on hold. [Latest assessment](reports/KGRIDE_1_0_RELEASE_CANDIDATE_UPDATE_02.md) and [setup](LOCAL_REVIEW.md). Next priority is durable result persistence and recovery across crashes before hosted qualification.

---

## Local review build | Protocol 3

Quick trial entry, account UI, support and operator workflow, packaged host and recovery tools integrated. Fresh extracted install passed startup. Tests verified local profile saving and two race finishes. Private review only, pending release qualification.

---

## Local player milestone cb71c28

Local profiles and results verified. Continuing with entry/navigation, operational safeguards, private support and release checks. No staging or public deployment.

---

## Profiles and results | Local verification

Competitive checkpoint 9afef63. SQLite profile lifecycle, friend requests, recovery and ledger tests passed. A browser saved a 16.37 s trial with 100 XP and 65 coins. Production accounts, internet operation and release remain unqualified.

---

## Local competitive modes

Road switch guard afde15f. Fixed and free races finished via live sockets, browser time trial completed, chase and circuit rule tests passed. Profile and progression work underway. Release gates open.

---

## Production continuation from aaf53db
Vehicle switching and competitive mode integration underway. No release approval.

---

## Package A | Hatchback integrated

Road clearance checkpoint 9b78d19. Hatchback, protocol 2, private room rendering, Find Me movement, reverse, touch emulation and desktop verification passed. Vehicle checkpoint 948e48d passed the complete validate5 rcA4 rerun. Eight local sockets verified. After map inset correction, 97 wider-road samples lack a lateral start. A remains partial. Next inspect KG 295 Street and narrow switch clearance before the B lifecycle extraction. [A continuation](reports/KGRIDE_1_0_A_CONTINUATION.md) and [release assessment](reports/KGRIDE_1_0_RELEASE_CANDIDATE_UPDATE_01.md). Local only. The complete programme remains open.

---

## A continuation | Road and handling checks

Combined baseline regression completed, static cross-sections quantified, KG 609 Street landing tested. Motorcycle wall escape initially failed the new test and passed with revised low-speed steering. Verified passing on both two-wheel vehicles. Authoritative collision messages added. Vehicle expansion and the full production programme remain open.

---

## Production continuation
Road cross-section audit and full regression rerun underway from 688caa0.

---

## KGRide 1.0 | Local production work authorized

Clean start fa4a7cc. Package A partial at bc0f0bd. Road survey, mapped collision alignment, named stops and solo recovery verified locally. Full vehicle work, B through H and physical acceptance pending. [A report](reports/KGRIDE_1_0_A_WORLD_GAMEPLAY_REPORT.md) and [release hold](reports/KGRIDE_1_0_RELEASE_CANDIDATE_REPORT.md). [Dependencies and gap audit](PRODUCTION_PROGRAMME.md). No public release approval.

---

## Phase 3.1 / 4.1.1 | Local recovery verified

The owner could open a public join form but received “Room server unreachable. Check Wi-Fi and port 4182.” Gameplay and enjoyment ratings remain untested. Phase 1 accepted, Phase 2 conditional, Phase 3 and limited Find Me not accepted. No later scope authorized.

The development site was live without its room service. Starting it restored access on the host. Use [one-command startup](MULTIPLAYER_STARTUP_GUIDE.md). Local browser tests covered public entry and both normal-timer match outcomes. Physical competition remains pending. See [diagnosis and evidence](MULTIPLAYER_CONNECTIVITY_REGRESSION.md), [timing and limitations](PERFORMANCE_RECOVERY_RESULTS.md), [3.1 report](reports/PIVOT_PHASE_3_1_REPORT.md) and [4.1.1 report](reports/PIVOT_PHASE_4_1_1_REPORT.md). Earlier status entries follow in historical order.

---

## Phase 3 and limited Find Me | Local demonstration

Implementation in local review. [Phase 3](reports/PIVOT_PHASE_3_REPORT.md) · [Find Me](reports/PIVOT_PHASE_4_1_FIND_ME_REPORT.md) · [physical instructions](MULTIPLAYER_PLAYTEST_GUIDE.md). Performance, physical competitive verification and owner acceptance remain open.

---

Phase 1 accepted. Phase 2 conditionally accepted with handling, camera, appearance and frame pacing debt. Phase 3 and only the Find Me portion of Phase 4.1 authorized, pending owner acceptance. Later scope locked.

The owner reported all nine Free Roam checks passing on separate devices. Both opened the game, selected Play Online, used distinct aliases, matched room codes, saw at least two guests, saw each other’s vehicles and names, located via minimap, drove away and followed, then returned to the meeting point. This resolves discovery on that configuration. Internet play, sustained performance and physical competition remain unverified. No replacement ratings.

---

[Phase 2.2 local recheck](reports/PIVOT_PHASE_2_2_RECHECK.md) passed with slower frame times. Physical two-device acceptance remains pending.

---

# Phase 2.2 | Physical review needed

The owner requested revision after testing Phase 2.1 on separate devices. Multiplayer enjoyment was 1/10. [Diagnosis and all original ratings](MULTIPLAYER_CONNECTIVITY_DIAGNOSIS.md). The game now has a shared entry, private invitations, public LAN rooms, player list, live locate and meeting return. [Two-device steps](MULTIPLAYER_DISCOVERY.md). Browser checks cannot certify phone connectivity. [Current report](reports/PIVOT_PHASE_2_2_REPORT.md). Phase 1 remains separate. Phase 2 is unaccepted. Phase 3 is locked.

---

# Phase 2.1 | Owner review pending

The owner rejected the original Phase 2 ride. Phase 1 remains a separate decision. Local two-vehicle handling and cameras were revised. [Practice](http://127.0.0.1:5173/?practice&activity=off) and [private experimental rooms](MULTIPLAYER_PROTOTYPE.md) are available. Two rendered guests and eight simulated sockets were tested separately. No Phase 3 approval, physical device validation or public release. See the [current report](reports/PIVOT_PHASE_2_1_REPORT.md) and [original scores](VEHICLE_HANDLING_RESULTS.md).

---

# KGRide | Pivot review

Local single-player free roam works with two selectable rides, visible riders, chase and cockpit views, map navigation, sound, traffic and pedestrians. [Play locally](http://127.0.0.1:5173/) and [review the evidence](reports/PIVOT_PHASE_1_REPORT.md). Owner review pending for cleanup and limited Phase 2. No multiplayer, larger vehicles for players, economy or campaigns. Photography no longer blocks the project. Verify real phones, handling, camera clearance and load spikes before expanding scope.

---

## Pre-pivot reference | Historical context only

# KGRide | Arkon Studio

## Phase 6.9 | Visual quality rejected, beta preparation suspended

Phase 4 conditionally accepted at 25 square kilometres. Downtown is deferred. Cold startup and switching frame failures remain unresolved. Phase 5 conditionally accepted. Phase 6 authorized. Phase 7 locked.

## What a rider can do

- Search mapped places, inspect the aerial map, rotate, zoom, pan, select a nearby rideable road and descend. The ride button waits for tile readiness and collision checks. Reduced motion is available.
- Pedal, steer and brake via keyboard or on-screen controls. Slopes affect speed. The cockpit supports free look. A compass minimap and HUD show roads, bearings, position, proximity and grade.
- Select Normal, Light or Off in Pause to control estimated motor traffic, roadside activity and pedestrians. [Local evidence](http://127.0.0.1:5173/tools/review5.html).
- Enable synthesized cycling, air and foliage sounds, adjust volume, pause, restart, return to overview, change graphics settings, toggle fullscreen and share a starting location.

## World and engineering

400 connected tiles cover the Kimihurura pilot and central, northern and eastern extensions through Kacyiru, Nyarutarama and Remera. KG 2 Avenue remains the 430.87 m fixture. Kigali Heights, the Convention Centre, the golf district, Amahoro and BK Arena are useful search and orientation checks. This is partial coverage of Kigali.

Python processes open geographical sources. TypeScript, native Three.js and Vite render terrain, roads, buildings, landmarks and instanced vegetation. The browser uses centre-first streaming, coarse previews, compact indexed meshes and bounded worker caches. [Architecture](ARCHITECTURE.md) and [asset register](ASSETS.md) distinguish mapped inputs from estimated materials, rooflines, frontage, vegetation and architectural detail. No additional imagery or model rights were assumed.

## Readiness

Verified on automated Edge runs including mobile viewport checks. Phase 4.8 met 250 ms warm tile p95 on three runs. The Phase 5 matched switching test measured 262.1 ms with activity on. Isolated startup and switching frame p99 exceeded the required limits. Main heap samples and retained buffer estimates are partial memory measures. Physical desktop and phone validation, auditory quality, user recognition and visual acceptance are open. Repeated facades, sparse forecourts and compressed minimap labels affect immersion. Moving and parked vehicles and pedestrians are available. No multiplayer or citywide route planner.

Run npm.cmd run dev and open the localhost URL. See [benchmark and device instructions](PERFORMANCE.md). Local evidence requires ignored captures. [Welcome](http://127.0.0.1:5173/data/phase48-welcome.png) | [KG 2](http://127.0.0.1:5173/data/phase48-ride.png) | [Arena](http://127.0.0.1:5173/data/arena-aerial.png) | [Landing](http://127.0.0.1:5173/data/phase48-arrival.webm) | [Cycling](http://127.0.0.1:5173/data/phase48-freelook.webm)

## History and recommendation

[4.7 recovery and optimization](reports/PHASE_4_7_REPORT.md) | [4.8 runtime and product review](reports/PHASE_4_8_REPORT.md)

[Integrated Phase 5 report](reports/PHASE_5_REPORT.md) | Two uninterrupted 1801-second runs completed with no tile errors. Shared frame spikes up to 907 ms remain unexplained.

[Phase 5.1](reports/PHASE_5_1_REPORT.md) | Traffic foundation on KG 2 Avenue. Vehicles run on KG 2 way 392346899.

[Phase 5.2](reports/PHASE_5_2_REPORT.md) | Traffic behaviour. Local traffic follows the graph across districts.

[Phase 5.3](reports/PHASE_5_3_REPORT.md) | Pedestrian simulation. Pedestrians use estimated roadside paths on eligible segments.

[Phase 5.4](reports/PHASE_5_4_REPORT.md) | Street atmosphere. Roadside detail and optional sound accompany the ride.

[Phase 5.5](reports/PHASE_5_5_REPORT.md) | Integrated city activity. Normal, Light and Off activity work within the existing cycling and aerial flow.

Phase 5 review build 361195d was superseded by conditional acceptance at a6c93b7.

[Phase 6.1](reports/PHASE_6_1_REPORT.md) | Product audit and baseline. Baseline captured before modifying the runtime.

[Phase 6.2](reports/PHASE_6_2_REPORT.md) | Visual fidelity and Kigali identity. Revised KG 2 and citywide rendering using reusable procedural details.

[Phase 6.3](reports/PHASE_6_3_REPORT.md) | Connected walking and traffic refinement. Bounded traffic and walking with connected paths on eligible edges.

[Phase 6.4](reports/PHASE_6_4_REPORT.md) | Performance and device compatibility. High remains default. Economy and Adaptive preserve street geometry. Light or Off controls activity independently.

[Phase 6.5](reports/PHASE_6_5_REPORT.md) | Rider experience and accessibility. Riders can find Kigali Heights and BK Arena and adjust motion and graphics while paused.

[Phase 6.6](reports/PHASE_6_6_REPORT.md) | Local beta candidate. Local candidate for review only. Follow [release checklist](BETA.md).

[Phase 6](reports/PHASE_6_REPORT.md) | Integrated performance and public beta review. Local review candidate completed. Public beta blocked.

[Phase 6.7](reports/PHASE_6_7_REPORT.md) | Final product acceptance and release readiness.

## Phase 6.7

Ready for restricted internal testing only. Public distribution blocked. See [gates](RELEASE_READINESS.md), [device matrix](DEVICE_TEST_MATRIX.md) and [6.7 report](reports/PHASE_6_7_REPORT.md).

[Phase 6.8](reports/PHASE_6_8_REPORT.md) | Private beta and real-world validation.

## Phase 6.8 | Internal validation

[Setup](BETA.md) | [Tester journey](PRIVATE_BETA_GUIDE.md) | [Feedback](PRIVATE_BETA_FEEDBACK.md) | [Results](PRIVATE_BETA_RESULTS.md) | [Development report](reports/PHASE_6_8_REPORT.md)

RC2 stays frozen at c41f903. A separate local review package offers optional diagnostic downloads. Owner-operated physical tests and distribution clearance are pending. Ready for restricted private testing only. Public release remains blocked and Phase 7 stays locked.

[Phase 6.9](reports/PHASE_6_9_REPORT.md) | Benchmark A implemented for local inspection. [Owner review](VERTICAL_SLICE_ACCEPTANCE.md) pending. The near character rigs and shop surroundings remain stylized. Cold latency and physical validation remain open. The previous readiness statement applies to 6.8 only. B, C and citywide reconstruction are on hold.

[6.9.1 investigation](reports/PHASE_6_9_1_REPORT.md) open. Benchmark A unaccepted. B, C and release remain on hold.

## Phase 6.9.1 | Geospatial investigation

[Phase 6.9.1](reports/PHASE_6_9_1_REPORT.md) completed as a feasibility experiment. [Local three-way review](http://127.0.0.1:5191/experiments/geo691/review.html). Only the upper arena frontage uses a photo. The operational application stays at 6.9. Owner review pending.

## Phase 6.9.2 | Photographic pipeline

The [external stereo trial](reports/PHASE_6_9_2_REPORT.md) produced explorable partial geometry in Chicago. Kigali imagery is still required. [Phone pilot](PHOTOGRAPHIC_CAPTURE_GUIDE.md) and [unsent access request](KIGALI_DATA_ACQUISITION.md) await owner review. The live game and Benchmark A acceptance remain unchanged.

## Phase 6.9.3 | Kigali pilot

[6.9.3 pilot](reports/PHASE_6_9_3_REPORT.md) has working CPU multi-view camera recovery and partial GLB surfaces from external Minnesota images. [Inspect](http://127.0.0.1:5173/experiments/capture693/?facade). No Kigali capture has arrived. Benchmark A remains unaccepted. Owner review of [capture](PHOTOGRAPHIC_CAPTURE_GUIDE.md) and [drafts](KIGALI_DATA_CONTACTS.md) pending.

## Phase 6.9.4 | [Intake report](reports/PHASE_6_9_4_REPORT.md)

Waiting for the owner to supply 36 authorized KG 17 photographs. The existing simulator and external examples remain unchanged. Benchmark A awaits evidence and owner review.
