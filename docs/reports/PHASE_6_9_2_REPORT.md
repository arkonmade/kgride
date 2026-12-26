# Phase 6.9.2 | Capture pipeline

## 1. Executive summary

Two real photographs produced an explorable partial textured mesh. This is a Chicago technical test. It is not a reconstructed Kigali street.

## 2. Objectives and scope

Validate a low-cost photographic path, investigate local survey access, design a small smartphone trial and preserve existing simulation and approvals.

## 3. Starting repository state

Verified d90bb14. Owner index.html alone was modified. Opened this report before implementation. Preserved the 6.9 and 6.9.1 work.

## 4. Implementation details

CPU feature matching, epipolar filtering, vertical alignment, stereo consistency, bounded interpolation, relative point generation, indexed mesh, texture encoding, two GLBs and a manifest. Added image screening and independent similarity-fit checks.

## 5. Current user-facing capabilities

[Explore](http://127.0.0.1:5173/experiments/capture692/) with WASD or arrows, drag, height, touch, reset and wireframe. The existing Kigali game remains separate and unchanged.

## 6. Missing functionality

No complete site, calibrated pose graph, surveyed scale, generalized multi-view fusion, integrated tile streaming or trained Gaussian model. The test camera is bounded and cannot travel around hidden geometry.

## 7. Product alignment

The owner requires real architecture. Retaining photographic detail at the museum entrance demonstrates the method but cannot establish recognition of BK Arena. No owner acceptance assumed.

## 8. Architecture and decisions

Keep Three.js. [Pipeline](../RECONSTRUCTION_PIPELINE.md), [techniques and costs](../RECONSTRUCTION_TECHNIQUE_COMPARISON.md) and [dataset register](../KIGALI_DATA_ACQUISITION.md) cover integration, license and procurement decisions.

## 9. Before and after measurements

1,494 inliers of 1,789 feature matches. Initial valid 75.49%, rising to 87.48% with estimated fill. Relative depth only. [Performance including limitations](../PERFORMANCE.md).

## 10. Methodology and hardware limits

Two views in one parallel stereo file, manually chosen crop and uncalibrated inverse depth. CPU with three OpenCV threads, Windows Iris Xe and about 16 GB RAM. Single local runs in Edge, mobile emulation only.

## 11. Passed, failed and unperformed tests

Passed CPU reconstruction, exact duplicate and synthetic transform tests, isolated tsc, desktop and phone-size Playwright checks, video playback, npm run build (existing large chunk warning), validate5.mjs 692, explore.mjs 69 and views.mjs review692. All 400 tiles and 8338 border samples checked. KG 2 stopped at mapped closure after 998.99 m. HTTP 503 and bad tile recovery passed. No physical capture, physical phone, trained splat, general multi-view dataset or field accuracy test.

## 12. Visual evidence and reproduction

[Front](http://127.0.0.1:5173/data/capture692/front.png), [oblique](http://127.0.0.1:5173/data/capture692/side.png), [recording](http://127.0.0.1:5173/data/capture692/walk.webm). See pipeline for reproduction and comparative evidence. Kim Scarborough photo adaptation, CC BY-SA 3.0 US, linked in ASSETS.

## 13. Bugs, debt and limitations

Missing surfaces, depth edges, fixed illumination and inferred focal length. Earlier automatic approval quota stopped browser inspection. Retry after continuation succeeded. First pip transfer reset. Recovered via isolated wheel installation. No survey requests sent.

## 14. Files created, modified or removed

- `docs/PHOTOGRAPHIC_CAPTURE_GUIDE.md`
- `docs/KIGALI_DATA_ACQUISITION.md`
- `docs/RECONSTRUCTION_PIPELINE.md`
- `docs/RECONSTRUCTION_TECHNIQUE_COMPARISON.md`
- `docs/PROJECT_STATUS.md`
- `docs/ROADMAP.md`
- `docs/ARCHITECTURE.md`
- `docs/ASSETS.md`
- `docs/RELEASE_READINESS.md`
- `docs/PERFORMANCE.md`
- `docs/reports/PHASE_6_9_2_REPORT.md`
- `experiments/capture692/check.mjs`
- `experiments/capture692/index.html`
- `experiments/capture692/prepare.py`
- `experiments/capture692/reconstruct.py`
- `experiments/capture692/tsconfig.json`
- `experiments/capture692/viewer.ts`

No tracked files removed. Generated evidence and private dependencies remain ignored.

## 15. Git checkpoints and working tree

Baseline d90bb14. Find the verified local commit with git log -1 -- docs/reports/PHASE_6_9_2_REPORT.md. SHA256 of owner HTML starts C5EA26BA, RC2 A1DE4231, private review 94125DB9, unchanged. No push or deployment.

## 16. Roadmap position

Phase 6.9.2 only. A remains unaccepted. B, C, public beta preparation and Phase 7 remain locked.

## 17. Recommended next steps

Validate 30–40 original stills first. Confirm held-out consistency and control residuals before attempting 155 m. Prioritize authorized surveys over citywide manual modelling.

## 18. Owner decisions and approvals

Owner to review [field card](../PHOTOGRAPHIC_CAPTURE_GUIDE.md) and choose whether to supply cleared originals and scale notes or authorize targeted enquiries. Separate approval required for paid processing, surveys or aerial capture.
