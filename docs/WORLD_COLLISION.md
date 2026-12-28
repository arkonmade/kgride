## Hatchback and competitive feedback

Protocol 2 adds a private per-player obstacle reason to Find Me. An input that hits arena bounds, a building, wall, fence or restricted road returns a short message to that player. Rival obstacle messages are excluded. Existing encounter filtering remains in effect.

The car uses 16 perimeter probes and a centre point, half-width 0.58 m and half-length 1.56 m before clearance padding. The 20 cm travel subdivision remains. This is approximate collision geometry. The server checks mapped arena solids. Local fixture and traffic behavior can still differ. A stopped car can reverse with both pedals. This uses collision checks in all modes and never restores a competitive pose from client history. Solo safe-pose validation also checks the car body. Traffic slows on fresh contact using the existing rider-centre hit test. Doors, mirrors and the full swept volume of other vehicles are not simulated.

See [survey](ROAD_ACCESSIBILITY_AUDIT.md) for the revised start selection and [verification](reports/KGRIDE_1_0_A_CONTINUATION.md) for measurements. Earlier policy below describes the first implementation.

---

# Movement and collision policy

The browser uses per-tile spatial indexes and Find Me uses 20 m server cells. Both call solids.ts for polygon interiors with 35 cm clearance, wall segments with 30 cm clearance, and access strips extending 1.8 m each side of the centreline. Each end of a restricted segment has a junction allowance of 15% up to four metres. These are game rules. They do not determine real-world access rights.

Both consumers split mapped barriers into spans of at most two metres. A gate within 60 cm of a span leaves an opening. This is an estimate of gate width and assumes open gates unless the access layer independently prohibits travel. Rendering skips these spans. Sight checks ignore access tags and still test walls, buildings and terrain. The bicycle and motorcycle share movement probes at most 20 cm apart. The motorcycle checks ahead as well. Heights affect grade and speed. Small curbs have no dedicated solid.

| Context | Policy |
|---|---|
| Solo and Free Roam | Wait for street detail and stay inside the map. Landmark and generated site walls and 55 cm point obstacles supplement mapped geometry. Human vehicles pass through each other. Parked and moving traffic slow both vehicles to 55% of speed on fresh contact. Overlap remains possible. Rooms additionally enforce a 184 m radius around the meeting point. |
| Solo recovery | Up to twelve recent clear poses over a metre apart. Back up requires a stop, two metres of separation and a fresh terrain, forward probe and traffic check. Reset clears history. The odometer stays unchanged. No restore in practice, rooms or competition. |
| Find Me | Server enforces arena bounds, mapped solids and access. Encounters require proximity and visibility. No local teleport, no physical human impact. Client-only street furniture, generated compounds, landmarks and traffic do not define competitive authority. Server stop reasons are still missing. |
| Future competition | Require server checkpoint rollback with time cost and route validation before enabling recovery. No race or Chase implementation in this milestone. |

Run the [survey and browser reproduction](ROAD_ACCESSIBILITY_AUDIT.md) after changing clearances. Regenerate optional development baked meshes before using them with a changed barrier policy.
