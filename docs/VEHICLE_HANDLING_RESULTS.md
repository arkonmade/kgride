## Phase 2.2 | Low speed corrections

Run `node tools/handling.mjs prior` and `node tools/handling.mjs` with Node 26. The prior flag reads 7b4b25a directly. The original before flag remains available. Same test conditions as below. Turn assistance blends out by 7 m/s. A small additional boost applies while braking. A gentler motorcycle launch fades by 5 m/s. Each touch button holds its own pointer until release or cancellation and provides immediate pressed feedback.

|60 FPS|Phase 2.1|Phase 2.2|
|---|---:|---:|
|Bicycle radius at 2 m/s|0.872 m|0.793 m|
|Bicycle 90° / U-turn|0.733 / 1.417 s|0.683 / 1.300 s|
|Bicycle recovery|1.233 s|1.117 s|
|Motorcycle low-speed radius|1.049 m|1.024 m|
|Motorcycle low-speed U-turn|1.717 s|1.667 s|
|Motorcycle recovery|0.733 s|0.717 s|
|Motorcycle 0 to 10 m/s|1.767 s|1.833 s|

At 30 FPS new radii were 0.792 and 1.022 m. Both U-turn times matched the new 60 FPS values. At 60 FPS the 10 m/s radii remained 5.627 and 6.378 m. Flat concurrent-input stops remained 3.860 and 3.144 m. No new owner ratings.

---

# Phase 2.1 | Handling results

Owner feedback at f312c4b

> i think problems insteeling mostly on bike like hardly to turn, also find yourself alone just riding is not fun

Original scores out of ten were bicycle 4, motorcycle 4, rider 3, first person 5, third person 3, motorcycle speed and handling 3, steering and braking 1, environment 5, interface 7 and overall enjoyment 6. Owner-reported mean 4.1. Only the owner can rate the revision.

## Diagnosis

A held A/D or touch input was binary. Steering eased in slowly, then the high-speed yaw cap fell as 12/speed or 10/speed. Because lateral turn radius is speed divided by yaw rate, radius grew quadratically once the cap took over. At 10 m/s the bicycle needed almost three six-metre road widths for a full turn. Near a wall, loss of speed dropped the motorcycle to just 0.36 radians/s of turning. Concurrent throttle cancelled much of the fixed brake. The slope term could further lengthen a stop. These are reproducible contributors. Personal preference remains open.

Heading drives velocity directly. The minimap, lane graph, camera gaze, model fork angle and visual lean exert no steering force. World probes stop movement at solid walls, restricted roads and unready boundaries. AI contact slows a bicycle. The motorcycle also probes traffic ahead. Touch uses captured pointers on separate buttons. No swiping or road snapping.

## Reproduction and measurements

Use Node 26 from the repository root. Run `node tools/handling.mjs before` to load the archived TypeScript from Git into memory, followed by `node tools/handling.mjs`. The first command uses Node's experimental type stripping. One shared test driver. New physics steps are at most 1/120 s. Real frame stalls over 80 ms still lose simulated time.

|60 FPS, original to current|Bicycle|Motorcycle|
|---|---|---|
|Low speed radius at 2 m/s, m|1.754 ? 0.872|2.007 ? 1.049|
|Low speed 90? / U-turn, s|1.483 / 2.867 ? 0.733 / 1.417|1.733 / 3.317 ? 0.883 / 1.717|
|Radius at 10 m/s, m|8.330 ? 5.627|10.054 ? 6.378|
|90? / U-turn at 10 m/s, s|1.417 / 2.733 ? 0.933 / 1.833|1.733 / 3.317 ? 1.067 / 2.067|
|Half steering response, ms|83 ? 50|117 ? 50|
|0 to 10 m/s, s|5.617 ? 5.617|1.467 ? 1.767|
|Speed at 10 s, m/s|10.788 ? 10.787|31 ? 26|
|Stop on flat, m|6.910 ? 3.860|7.761 ? 3.144|
|Stop on 10% descent, m|8.047 ? 4.191|9.196 ? 3.358|
|Wall recovery, s|2.400 ? 1.233|3.267 ? 0.733|
|Fastest tested 10 m radius turn, m/s|10 ? 14|9 ? 13|

At 30 FPS the bicycle's 10 m/s radius changed from 8.288 to 5.607 m and motorcycle from 10.041 to 6.372 m. New 90? times were 0.933 and 1.067 s. Both new braking results matched 60 FPS within 1 mm at displayed precision. Steering half response was 67 ms for both at 30 FPS. Remaining differences include input sampling and test threshold quantization.

Flat turns hold A and restore target speed each frame. Radius is half the sideways displacement at 180?. Two m/s is the low-speed test point, not a mathematical minimum. The arcade controller allows pivoting at zero. The speed proxy scans integer speeds for the highest that fits a 10 m radius. This does not establish a human driver's maximum controllable speed. Launch holds W. Stops hold W and S from 10 m/s to reproduce conflicting input. Wall test drives into a synthetic line at 2 m then holds W+A until speed exceeds 1 m/s.

## Practice

[Open the route](http://127.0.0.1:5173/?practice&activity=off). Follow cyan markers north along KG 2, brake for a left at KG 680, avoid the orange advisory cone, turn right at KG 676, make a slow U-turn and return downhill or uphill with the road. R resets. The cone and gates provide guidance only. Use Pause at rest to change vehicles. Compare both directions and hold the brake while turning on the slope. The existing map and streets remain unchanged.

[Actual turn recording](http://127.0.0.1:5173/data/turns.webm) shows two short U-turn drills on the mapped starting road. Input-driven changes measured 3.146 and 3.097 radians over 3.86 and 4.61 m. It does not cover every gate. No automatic score for control feel.
