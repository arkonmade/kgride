# KGRide | Arkon Studio

Follow the eight phases in ROADMAP.md. Phase 1 accepted, Phase 2 conditionally accepted. Phase 3 and limited Phase 4.1 Find Me authorized pending review. Local work on packages A through H is authorized under PRODUCTION_PROGRAMME.md. Require approval for major changes of direction and external commitments. Gameplay and social driving lead. Photography and architectural benchmarks no longer gate development. Preserve the 400 tiles, historical reports, releases and private imagery exclusions. No paid services or third-party contact without permission.

Develop locally. Obtain explicit approval before pushing to GitHub or publishing.
Keep the simulator independent. Bike NYC and its offline mirror are references for rider experience only. Do not copy their code, models or other assets.
Use TypeScript, Vite, native Three.js and Python. Prefer free geographic sources and preserve attribution and data licenses.
Read ARCHITECTURE.md and ROADMAP.md before changing data contracts. Edit the compiler and regenerate public/world instead of editing JSON directly. Keep raw extracts and local packages under ignored data/.
Run npm run build and the browser checks in README.md after changes. Report actual verification and limitations. Update the roadmap when a milestone changes.

Phase 4 uses tools/kigali.json for region definitions. Rebuild the connected layer with tools/region.py and keep the public/world pilot unchanged. Run tools/check_city.py alongside both original geography checks. See ARCHITECTURE.md for pinned inputs and directions. Do not check in raw data, local test captures or downloads.

## Permanent reporting rule

Every assigned development prompt, phase or subphase must produce a dedicated Markdown development report inside docs/reports/ and update docs/PROJECT_STATUS.md before completion. This includes interrupted, partially completed and unsuccessful tasks. Open a unique report at the start, record progress and leave an accurate handoff on interruption. Preserve finalized reports. Use a new filename for follow-ups. Keep status application-wide. Distinguish implemented, verified, estimated, incomplete and planned work. Include all sections below in every report.

1. Executive summary
2. Objectives and scope
3. Starting repository state
4. Implementation details
5. Current user-facing capabilities
6. Missing functionality
7. Product alignment
8. Architecture and decisions
9. Before and after measurements
10. Methodology and hardware limits
11. Passed, failed and unperformed tests
12. Visual evidence and reproduction
13. Bugs, debt and limitations
14. Files created, modified or removed
15. Git checkpoints and working tree
16. Roadmap position
17. Recommended next steps
18. Owner decisions and approvals
