# Phase 6.9.3 | Kigali acquisition and reconstruction pilot

## 1. Executive summary

An actual multi-view workflow recovered partial surfaces from two external commercial-building photo sequences. No new Kigali reconstruction is claimed. Benchmark A remains unaccepted.

## 2. Objectives and scope

Prioritize source acquisition, private capture intake, scalable photo processing, optimization and reversible integration without changing the production game.

## 3. Starting repository state

Verified 41814c9 with only owner index.html modified. Report opened before implementation. Existing game, Chicago trial, earlier reports and archives preserved.

## 4. Implementation details

Private intake, EXIF, blur and exposure screening, geometric overlap and diversity warnings. PyCOLMAP poses, bundle adjustment and sparse points. CPU plane sweep, consistency filtering, JPEG-textured LOD meshes, control fitting and GLB export. Meshoptimizer compression and isolated replacement registry.

## 5. Current user-facing capabilities

[Inspect the oblique result](http://127.0.0.1:5173/experiments/capture693/?facade), overhead result or Chicago pair. Move, look, change height and switch wireframe. Owner can screen a local folder without uploading it.

## 6. Missing functionality

No local owner photos, surveyed correspondences, full 360-degree building, automatic privacy masking, dense fusion across all views, physical phone tests, real replacement in a live tile or licensed citywide survey.

## 7. Product alignment

Real photographic detail is visible but holes and baked lighting remain. This external test establishes a processing path only. No local recognition score.

## 8. Architecture and decisions

[Method](../MULTIVIEW_RECONSTRUCTION.md) and [registry](../RECONSTRUCTION_ASSET_REGISTRY.md). Keep Three.js and independent collision geometry. Camera metadata from the published dataset assisted selection only. The solve used original photographs, without supplied poses or meshes.

## 9. Before and after measurements

Chicago fell from 8.45 MB to 1.71 MB. [Matched results and economic scenarios](../ASSET_OPTIMIZATION_RESULTS.md). 12/12 overhead and 9/9 oblique cameras solved separately. Oblique depth support varied from 34.3% to 74.9% with window size and reference selection.

## 10. Methodology and hardware limits

Windows Iris Xe, no CUDA available, about 16 GB RAM, 12 logical CPUs. CPU-only, 832 × 624 depth grid. Small sequences. Frame measurements in local headless Edge. No 36-photo throughput extrapolated as a measured result.

## 11. Passed, failed and unperformed tests

Passed isolated TypeScript, production build with chunk warning, validate5.mjs 693 including geography and mapped KG 2 closure at 998.98 m, explore.mjs 69, views.mjs review693, browser movement and wireframe tests, seven registry fixtures, synthetic scale and holdout checks, two external camera solves and dense GLB loads. Private intake correctly reported empty. No real Kigali registration, physical device trial or commercial access verification.

## 12. Visual evidence and reproduction

[Evidence and exact commands](../MULTIVIEW_RECONSTRUCTION.md). Earlier Chicago stereo content remains licensed separately. Minnesota images, GLBs and evidence in ignored data/capture693. See [asset credits](../ASSETS.md).

## 13. Bugs, debt and limitations

Initial JPEG end-marker check rejected valid DJI files with trailing metadata. Content length and decoding succeeded. Initial harness reload and type errors were corrected. Overhead views were inadequate for facade recognition. Reflective windows and weakly textured siding remain incomplete. No artifact is approved for game placement.

## 14. Files created, modified or removed

- `docs/PROJECT_STATUS.md`
- `docs/KIGALI_DATA_ACQUISITION.md`
- `docs/PHOTOGRAPHIC_CAPTURE_GUIDE.md`
- `docs/RECONSTRUCTION_PIPELINE.md`
- `docs/ARCHITECTURE.md`
- `docs/ASSETS.md`
- `docs/PERFORMANCE.md`
- `docs/ROADMAP.md`
- `docs/RELEASE_READINESS.md`
- `docs/KIGALI_DATA_CONTACTS.md`
- `docs/RECONSTRUCTION_ASSET_REGISTRY.md`
- `docs/ASSET_OPTIMIZATION_RESULTS.md`
- `docs/MULTIVIEW_RECONSTRUCTION.md`
- `docs/reports/PHASE_6_9_3_REPORT.md`
- `experiments/capture693/align.py`
- `experiments/capture693/check.mjs`
- `experiments/capture693/compare.py`
- `experiments/capture693/dense.py`
- `experiments/capture693/fetch.py`
- `experiments/capture693/index.html`
- `experiments/capture693/optimize.mjs`
- `experiments/capture693/pilot.py`
- `experiments/capture693/registry.test.ts`
- `experiments/capture693/registry.ts`
- `experiments/capture693/tsconfig.json`
- `experiments/capture693/viewer.ts`

No tracked files removed. Private intake outside repository. No generated binaries staged.

## 15. Git checkpoints and working tree

Baseline 41814c9. Locate final checkpoint using git log -1 -- docs/reports/PHASE_6_9_3_REPORT.md. Original owner HTML and release hashes unchanged. No pushes or deployments.

## 16. Roadmap position

Corrective work inside Phase 6. A unaccepted. B and C, public beta preparation and Phase 7 remain locked.

## 17. Recommended next steps

Screen the [36-image pilot](../PHOTOGRAPHIC_CAPTURE_GUIDE.md) before expanding. Prefer targeted ground capture. Request municipal survey information only after approval.

## 18. Owner decisions and approvals

[Prioritized contacts and three unsent drafts](../KIGALI_DATA_CONTACTS.md). Owner supplies authorized photos or authorizes an enquiry. No organization contacted, no restricted archive downloaded, no paid service, account creation or drone survey.
