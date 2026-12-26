# RC2 physical acceptance

Every row awaits owner testing. Automated Edge and Chrome runs and phone viewport simulation are separate evidence.

|Device|Browser|Test condition|
|---|---|---|
|Dedicated GPU desktop|Chrome and Edge|1080p and native resolution, AC|
|Integrated Windows laptop|Chrome, Firefox and Edge|AC and battery saver|
|Mid-range Android|Chrome|Portrait and landscape, battery|
|Lower-powered Android|Chrome|Economy and High, rotate twice, record heat and battery|
|iPhone|Safari|Portrait and landscape, low power on and off|

1. Use the verified archive preview in [BETA.md](BETA.md). Run the baseline first. Repeat with the diagnostic companion and a fresh tab as described in the [tester journey](PRIVATE_BETA_GUIDE.md). Record the actual build for every result.
2. Clear site data before three launches. Record time to visible map, first successful zoom, enabled start and completed descent. Capture a performance trace. Rotate and pan, try More map and restore, search all eight report locations, switch rapidly and start on KG 2. Confirm accurate labels, legible controls, no missing ground and smooth descent.
3. Use keyboard only including Tab, Enter and Escape. Enable OS reduced motion and confirm short descent. Test screen reader names, 200% zoom, contrasting focus, fullscreen exit, share and reopen, deny clipboard and manually copy. On phones hold pedal and steer simultaneously, then release and rotate. Check no stuck input.
4. Ride 30 minutes across multiple boundaries. Check braking, reset, crossing and vehicle behaviour, curb contact, look, pause and resume. Verify sound starts only on request, volume, mute, wind and traffic balance with headphones. Compare High, Economy and Adaptive and Normal, Light and Off. Repeat a fixed route twice.
5. Go offline before selecting a distant destination. Confirm start stays unavailable. Restore network and wait for automatic recovery. Repeat at first landing to test activity retry. Lock and unlock, switch tabs, then verify controls. Record any crash or lost context.
6. Press P for diagnostics with focus outside forms. Record frame intervals with browser profiler including p99, tile p95, calls, triangles, geometries and textures. Sample OS process memory, dedicated/shared GPU memory and thermal state at 0/10/20/30 minutes. Record unavailable counters as unknown. Note battery drop, throttling, stutter and any suspension separately.

## Copy per device and browser

|Build hash / OS / model / GPU / browser version|Resolution / DPR / power / network|Startup x3 / descent|Input / audio / accessibility|Recovery / errors|Frame p95 / p99 / max / tile p95 ms|Memory series / heat|Result / evidence / initials|
|---|---|---|---|---|---|---|---|
|Pending||||||||

Fail on unrecovered errors, unusable controls, crashes, sustained growth, tile p95 at or above 500 ms or desktop p99 at or above 33.3 ms. Flag every stall over 100 ms. Check capable desktop 60 FPS and mobile 30 FPS separately. Remove personal details from traces.

## Phase 6.8 handoff

All physical rows are pending owner participation. Windows 11 integrated hardware hosted automated tests only. Test both graphics classes on Windows. No dedicated GPU, phone, physical iPhone, installed Firefox or Safari available in the session. Fill the template above once per configuration and append anonymized observations to [results](PRIVATE_BETA_RESULTS.md). For audio, clipping, motion and touch, include the active graphics and activity settings. Record cold and reload times separately.
