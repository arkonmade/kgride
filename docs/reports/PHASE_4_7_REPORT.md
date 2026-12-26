# KGRide 4.7 development report

## 1. Executive summary

Worker mesh reuse reduced warm latency. Cold startup remained over budget.

## 2. Objectives and scope

Recover Remera and benchmark geometry without adding coverage.

## 3. Starting repository state

4f9ea95 plus interrupted Remera work. See 4befcf8 for the recovery.

## 4. Implementation details

Added footprint filtering, terrain-aware mesh reuse, cancellation, LOD hysteresis and stage tracing.

## 5. Current user-facing capabilities

Explore 25 square kilometres, search and land, ride with keyboard or touch, use maps, audio and sharing.

## 6. Missing functionality

Downtown and later phases remain outside the build.

## 7. Product alignment

Connected landmark rides are possible. Visual parity and device readiness remain unverified.

## 8. Architecture and decisions

Bounded runtime cache won over 32.98 MB of experimental packs for 42 tiles.

## 9. Before and after measurements

Deep warm tile p95 741.7 ms became 156.6 to 270.5 ms. Spawn p95 2180 became 879 to 1289 ms.

## 10. Methodology and hardware limits

Headless Edge at 980 by 600 with SwiftShader allowed. Two concurrent 640 by 400 endurance runs. See [measurements](../PERFORMANCE.md).

## 11. Passed, failed and unperformed tests

Build, 400 centres, recovery, gameplay and two 1801-second rides passed. Cold startup and switching p99 failed. No physical validation.

## 12. Visual evidence and reproduction

Use tools/compare47.html with archived local captures. Reproduce using node tools/views.mjs with distinct labels on the respective builds.

## 13. Bugs, debt and limitations

First-load contention and upload stalls persist. Main heap samples cannot establish total GPU memory stability.

## 14. Files created, modified or removed

Recovery added venue generation and eastern source and tile data. Engine changes include src/frontage.ts, staticMesh.ts, tiles.worker.ts, world.ts, tools/bake47.mjs, compare47.html, corridor.mjs, pixels47.mjs, profile46.mjs and four docs. Exact history via git diff --name-status 4f9ea95 706c3ce.

## 15. Git checkpoints and working tree

4befcf8 recovery, 290a106 implementation, 706c3ce validation. Clean at handoff.

## 16. Roadmap position

Phase 4 active. Phase 5 locked.

## 17. Recommended next steps

Investigate startup and GPU submission before proposing growth.

## 18. Owner decisions and approvals

Keep Downtown paused. Owner approval required to advance phases.
