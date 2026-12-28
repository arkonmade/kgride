# Package A | Road access and recovery

## 1. Executive summary

Package A is partially implemented. KG 2 access remains closed and solo riders can back away.

## 2. Objectives and approved scope

Audit accessibility, align mapped obstacles and make blocked movement recoverable. Preserve multiplayer authority and the existing city.

## 3. Starting project state

Clean main fa4a7cc. Browser boolean stops, separate server wall rules, point-based gates and a motorcycle traffic hard stop.

## 4. Implementation completed

Shared mapped geometry, direction-independent gate cuts, tree clearance, reason messages, development overlay, bounded solo recovery, an indexed survey and a browser regression.

## 5. Current user capabilities

Ride either vehicle in solo, respond to a named obstacle, turn around or restore a recent safe pose where available. Use Reset if no history exists. Online players retain existing meeting controls.

## 6. Missing or incomplete functionality

No car, camera overhaul, server recovery penalty system, competitive stop notices or full collision parity. Chase and racing depend on future work.

## 7. Product vision alignment

Keep movement understandable and social play fair while preserving mapped restrictions.

## 8. Architecture and technical decisions

[Collision policy](../WORLD_COLLISION.md) separates sight from movement. No new competitive client authority or persistent state.

## 9. Before-and-after metrics

Previously no local rollback. Two Edge runs backed up 2.623 and 2.621 m. One raw tree sample intersects the centreline versus zero after placement. No claim of a prior runtime tree collision or speedup.

## 10. Testing methodology and hardware

Windows, i7-1255U, Playwright Edge with SwiftShader permitted. Survey uses 20 m cells, midpoint spacing up to 2 m. No physical phone or independent peer.

## 11. Passed, failed and unperformed tests

Build and type check, roadAudit, handling, testMatch, testWire, testRoadRecovery, avenue, pivotBuild, pivotTouch and playPivot passed. The first build failed on Vite types and passed after restoring the reference directive. Both host HTTP endpoints and health checks passed. validate5 was interrupted after geography, activity, smoke, district and tile recovery output. The benchmark was rerun separately. Full uninterrupted suite, endurance, physical devices and release qualification remain open.

## 12. Visual evidence and reproduction instructions

Run node tools/roadAudit.mjs and node tools/testRoadRecovery.mjs with Vite on 5173. [Stop](http://127.0.0.1:5173/data/rcA-stop.png), [restored](http://127.0.0.1:5173/data/rcA-recovered.png), [canvas video](http://127.0.0.1:5173/data/rcA.webm). The video excludes HTML. Captures are ignored locally.

## 13. Known bugs and technical debt

Review 420 building and 42 barrier samples. AI overlap, approximate gate widths, visual clipping, unverified landing clearance and local versus competitive prop differences remain. See [survey](../ROAD_ACCESSIBILITY_AUDIT.md).

## 14. Files created, modified, archived and removed

Added src/solids.ts, src/roadFeedback.ts, tools/roadAudit.mjs, tools/testRoadRecovery.mjs and both linked guides. Changed src/environment.ts, frontage.ts, main.ts, navigation.ts, style.css, world.ts and tools/arena.mjs. Consolidated polygon and access math. Removed no files. See consolidated report for governance edits.

## 15. Git status, checkpoints and working tree

bc0f0bd local code checkpoint. Documentation follows separately. No public or owner HTML changes.

## 16. Roadmap progress

First milestone within A. Existing roadmap acceptance unchanged.

## 17. Recommended next steps

Inspect flagged intersections and blocked landing cases. Add bilateral vehicle and mobile tests, authoritative stop reasons, camera clearance, safe competitive recovery and a feasibility trial for a complete networked car before B.

## 18. Decisions requiring owner approval

No approval needed for continued local implementation. Owner physical gameplay acceptance and external approvals remain outstanding.
