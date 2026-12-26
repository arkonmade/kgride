# Reconstruction pipeline | external stereo trial

[Open the interactive viewer](http://127.0.0.1:5173/experiments/capture692/) · [Front](http://127.0.0.1:5173/data/capture692/front.png) · [Side](http://127.0.0.1:5173/data/capture692/side.png) · [Wireframe](http://127.0.0.1:5173/data/capture692/wire.png) · [Continuous recording](http://127.0.0.1:5173/data/capture692/walk.webm)

The input is two different exposures presented side by side, [Kim Scarborough’s Chicago parallel stereo pair](https://commons.wikimedia.org/wiki/File:Art_Institute_of_Chicago_Lion_Statue_(parallel_stereo_pair).jpg). This is a technical demonstration outside the KGRide map. The derived GLBs, depth products, screenshots and video are adaptations under [CC BY-SA 3.0 US](https://creativecommons.org/licenses/by-sa/3.0/us/). Include this attribution, license, original link and changes when sharing. No rights to imply endorsement. The underlying KGRide application is separate.

## Run from the repository root

Requires the project npm installation, Edge, Python 3.13 and NumPy. This workstation already had NumPy 2.5.5 in data/libs. The final run used the isolated NumPy 2.2.6 with OpenCV 4.12, which requires NumPy below 2.3 for this Python. Do not overwrite the project GIS packages.

```powershell
New-Item -ItemType Directory -Force data/capture692
curl.exe -fsSL 'https://upload.wikimedia.org/wikipedia/commons/b/b6/Art_Institute_of_Chicago_Lion_Statue_%28parallel_stereo_pair%29.jpg' -o data/capture692/pair.jpg
py -m pip install --target data/capture692/libs --only-binary=:all: numpy==2.2.6 opencv-python-headless==4.12.0.88
py experiments/capture692/prepare.py check
py experiments/capture692/reconstruct.py
node_modules\.bin\tsc.cmd -p experiments/capture692
npm.cmd run dev
```

With Vite on loopback 5173, run node experiments/capture692/check.mjs in a second shell. WASD or arrows move, Q/E change height, drag adjusts aim. Touch buttons perform the same movement. Reset returns to the original left camera. Wireframe exposes the mesh. Movement is deliberately limited to the source region. The viewer has no bicycle physics or surveyed ground.

## Implemented

- Local JPEG/PNG triage with py experiments/capture692/prepare.py screen "PRIVATE_FOLDER". SHA256 catches exact duplicates. A difference hash flags similar candidates, including potentially useful stereo frames. Inspect flags manually. Laplacian variance and clipped fractions are heuristics, never automatic rejection criteria. Originals remain unchanged.
- The dedicated reconstruction script pins the source SHA, splits the pair at measured crop positions, finds SIFT features, ratio filters them, estimates a fundamental matrix by RANSAC and fits vertical alignment. This estimates relative epipolar geometry only. Calibrated poses, baseline, focal length and metric depth are unknown.
- CPU semi-global stereo matches both directions and rejects inconsistent correspondences. First run left holes at weakly textured surfaces. Final run estimates gaps from locally agreeing disparities in 4, 9 and 16 px neighbourhoods. Support is iterative. The measured.png mask records the initial valid set. depth.png visualizes disparity, not metres. Using inverse disparity with an assumed convergence offset and focal length creates a relative point grid. No external building geometry.
- Generate indexed triangles at 7 and 3 pixel spacing, omit invalid vertices and reject faces above 9% relative depth spread. Sample a JPEG texture from the left view and export two unlit GLBs with explicit license metadata. The manifest registers an unlocated external sample. The viewer loads preview then detail and disposes the old resources. This is sequential refinement, not geographic tile streaming. Large holes, fixed lighting, sky fragments and occluded backs remain.
- py experiments/capture692/prepare.py fit "controls.json" accepts paired arrays named local and world of four or more XYZ points. The output is a row-major 4×4 similarity transform for column vectors with residuals, always unapproved. Tested on a known synthetic transform and degenerate input. No actual scene was positioned. Use KGRide x east, y up, z south in metres per [registration contract](RENDERING_ARCHITECTURE_COMPARISON.md). Never fit this relative stereo relief as a surveyed object.

## What a Kigali pipeline still needs

The demonstration script is intentionally specific to the known stereo pair. **Do not replace pair.jpg with phone photos.** A general pipeline needs lens calibration, multi-view pose optimization, dense fusion, held-out validation, privacy and dynamic masks, texture blending, simplification and seam review. Use surveyed control only after source alignment. Require independent check points. Establish acceptable errors relative to visible kerbs and gates before merging.

Convert cleared geometry to local GLBs with material atlases and test KTX2. Register each owner tile, bounding volume, LOD error, source hash, dated license and transformation. Retain proxy geometry until the next level is ready. Test 3D Tiles only when spatial distribution justifies it. Keep road graph, audio, traffic, touch controls, bicycle ground and colliders independent. Replace a visual shell only after registration and occlusion tests. Mask cars, people, wind-blown leaves and moving shadows before meshing. Recapture gaps. Avoid adding simulated trees on top of baked trees. No integration into main.ts yet.

## Phase 6.9.3 | Kigali pilot

[Multi-view guide](MULTIVIEW_RECONSTRUCTION.md) supersedes the two-view-only limitation for controlled trials. The Chicago script remains specific to its pair. Camera recovery and the CPU plane sweep run locally on independent frames. No hidden surfaces are filled by stereo illustration.

## Phase 6.9.4 | [Intake report](reports/PHASE_6_9_4_REPORT.md)

Stop at empty intake. Once originals arrive, run `py experiments/capture693/pilot.py check` and review private quality.json before registration.
