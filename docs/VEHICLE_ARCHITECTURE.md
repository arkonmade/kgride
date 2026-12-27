## Competitive rules

Both ride categories reuse the [server handling integrator](COMPETITIVE_MOVEMENT.md). Select matching categories in the lobby. Competitive switching is locked until return to lobby. Normal Solo and Free Roam handling is unchanged.

---

## Phase 2.1 | Current behavior

[Handling evidence](VEHICLE_HANDLING_RESULTS.md) supersedes prior brake and grip values. Speed-dependent yaw, rapid return to neutral and bounded substeps replace the old steering cap. Braking overrides drive and tapers from 12 or 16 m/s? at 7 m/s to 70% near rest. Motorcycle drive starts at 6.6 m/s? before losses and caps at 26 m/s. Remote pose updates interpolate position and heading, animate wheels from traveled distance and derive pitch locally.

---

# Vehicles and player presentation

vehicles.ts holds the two immutable definitions. Metres, seconds and radians are used throughout. Seat coordinates, axle spacing, wheel radius, steering lock, cadence, eye and chase offsets, sound and simplified traction parameters drive presentation and handling. The id selects the exterior and cockpit variant. handling.ts advances a state using held actions and terrain queries. Drag, acceleration and grade act along the heading. Bicycle braking is 9 m/s? and motorcycle braking 13 m/s? before drag and slope. Both cap integration probes at 20 cm. Motorcycles add a 39 cm forward probe and traffic occupancy. This is a simplified collision envelope.

garage.ts owns selection, presentation and camera mode. At rest the pause menu permits switching while preserving world position. exterior.ts builds original painted geometry batched by moving joint. Body roll, fork steering, wheel spin and pedal legs consume Pose only. A future remote player can have one exterior per entity driven by interpolated snapshots. Camera, input and UI belong exclusively to the local player. Keep future four-wheel integration separate from two-wheel lean. Add a bounds and handling strategy when that second chassis exists.
