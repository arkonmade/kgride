# Multi-view reconstruction | Phase 6.9.3

## Private intake

Created C:\Users\iwmvi\KGRide-Private\KG17\originals outside the repository, Vite root and release inputs. No Kigali photos were supplied. Do not put private photos, exports, GPS reports or camera databases in the project or web root. Treat location metadata and derived files as private. No network calls in the intake, solve or dense commands. Run these from the repository root.

```powershell
py experiments/capture693/pilot.py check
```

Read quality.json one level above originals. With no JPEG or PNG input the checker prints the exact directory and exits 2. Use one lens, resolution and orientation. Batch limit 50. Target 30–40. File order is alphabetical, so use padded names. A successful command does not certify a set. Check every warning.

- Metadata checks camera model, date, focal length and GPS presence. Missing GPS is not fatal if controls exist. Images are EXIF-oriented for screening. Supply consistently upright pixels for solving.
- Review Laplacian variance below 40, clipped fraction above 18% or brightness more than 35 levels from median. These are triage heuristics at up to 960 px. Exact SHA matches are omitted. Difference hash flags possible near duplicates without removing legitimate baseline frames.
- SIFT and geometric checks compare each frame to the next two. Fewer than 30 adjacent inliers suggests a gap. Small median shifts or high homography support suggest weak baselines, flat scenes or rotation. These are proxies, not measured percent overlap. Add bridging frames rather than deleting all similar shots.
- Pose diagnostics include unregistered filenames, mean reprojection error and maximum angle between solved viewing axes. Angles below 15° trigger review. A large maximum does not imply full coverage. Inspect corners, featureless walls, trees and reflective areas separately.

## Processing

```powershell
py experiments/capture693/pilot.py solve
py experiments/capture693/dense.py
py experiments/capture693/align.py
```

Run solve only after checking issues. It repeats screening and starts a fresh timestamped solution under the private root. Rechecking writes a fresh quality report, so rerun solve before dense. PyCOLMAP uses CPU SIFT, exhaustive matching, a shared SIMPLE_RADIAL camera, incremental registration and bundle adjustment. The selected largest sparse model and sparse.ply stay local. Exhaustive matching scales quadratically. A 40-image batch has 780 pairs versus 66 in the 12-image test. CPU time may reach tens of minutes. No 40-image timing claimed.

Dense uses a selected registered camera (middle by sorted filename, or --ref followed by a zero-based index) and up to six nearest solved cameras. It undistorts the photos, warps neighbouring observations onto candidate depth planes using solved relative poses, and requires agreement from at least three other views. The depth range comes from sparse points. Low texture, low correlation and inconsistent depths are rejected. Exported unlit GLB vertices are in reference camera space with +Y up and forward along −Z. JPEG UVs come from that camera. This is a partial surface. It does not fuse back faces, fill occlusions or generate a city model. Successive reference runs overwrite GLBs. Save each run privately if comparing alternatives.

Alignment is optional and requires controls.json under KG17, with matching local and world arrays of XYZ triples. Mark identifiable vertices in the exported GLB frame before viewer scaling. Convert independently surveyed coordinates to the KGRide frame and verify heights. The first four or more pairs fit a similarity transform with scale. Last two check it without influencing fit. Review fit.json and reject inaccurate fits. No automatic geographic placement. Two approximate tape distances alone do not supply these six points.

## Reproduction of external work

Windows, Python 3.13, 12 logical processors, 16.89 GB physical memory, Intel Iris Xe and 415.7 GB free disk at inspection. No colmap command or NVIDIA tooling detected. [PyCOLMAP](https://colmap.github.io/pycolmap/pycolmap.html) 3.13 reports CUDA false. No GPU dense or Gaussian training. Existing OpenCV and NumPy are in the [6.9.2 environment](RECONSTRUCTION_PIPELINE.md). Pillow is provided via data/libs. Use the following for the external test only.

```powershell
py -m pip install --target data/capture693/libs --no-deps --only-binary=:all: pycolmap==3.13.0
py experiments/capture693/fetch.py
py experiments/capture693/fetch.py --facade
py experiments/capture693/pilot.py solve --external
py experiments/capture693/dense.py --external
py experiments/capture693/pilot.py solve --external --facade
py experiments/capture693/dense.py --external --facade --wide --ref 2
py experiments/capture693/align.py check
node experiments/capture693/optimize.mjs
node_modules\.bin\tsc.cmd -p experiments/capture693
```

Fetch reads only the two small [Matt1up](https://huggingface.co/datasets/Matt1up/drone-building-scans) image subsets, about 220 MB combined, on explicit invocation. No upstream precomputed model or poses were used for reconstruction. A pose sidecar helped select obliques. The original Chicago detail GLB from 6.9.2 is needed for optimization. Run npm run dev on port 5173, then node experiments/capture693/check.mjs and py experiments/capture693/compare.py. [Viewer](http://127.0.0.1:5173/experiments/capture693/?facade). WASD or arrows, drag, Q/E, wireframe and reset. Owner assets are intentionally not loaded by this page.

## Observations

12 Minnesota roof views registered with 9,155 points, 1.033 px mean error and 30.54° viewing-axis span in 132.9 seconds including screening. Dense took 30.87 s. 84.7% of reference pixels passed depth heuristics. Nine oblique photos registered with 3,205 points, 0.874 px mean error and 57.74° span in 93.99 s. Initial dense run 21.53 s and 34.29% support. Percentages describe pixels before mesh decimation, not completeness or accuracy in real space. The roof result shows shingles and yard detail but tells us little about the street. No formal Kigali validation or physical device testing.

## Refinement evidence

BASE uses 9 × 9 correlation windows and 72 planes. The --wide option uses 21 × 21 and 120 planes. The 0.55 correlation cutoff, texture threshold and three-neighbour requirement are unchanged. On image 0375 support went from 34.29% to 43.32% in 52.30 seconds. Selecting 0373 (zero-based reference 2) with wider windows yielded 74.89% in 50.19 seconds. This different viewpoint has different overlap. Wider windows can blur depth edges. These are support values, not accuracy estimates. Two runs on the same model produced identical detail GLBs, SHA256 B08A880B5A70FE2048D76C0FD72BBB553E04EE58FDBD4F080682161B2EABC25B. Re-solving may change camera estimates.

Final output is a 657,796-byte preview and 4,211,452-byte detail GLB with 175,713 triangles. [Front](http://127.0.0.1:5173/data/capture693/final.png) and [side](http://127.0.0.1:5173/data/capture693/final-side.png) show real openings and roof details but substantial dark gaps in the windows, roof and foreground. Use --wide only after checking the basic result. Review another --ref index for missed corners. Phone pilot and control fit remain untested on actual Kigali observations.
