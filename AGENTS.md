# KGRide · Arkon Studio

## Approved seven-phase roadmap (locked)

1. Phase 1 — Geographical Prototype
2. Phase 2 — Visual Fidelity and Engine Maturation
3. Phase 3 — Landmarks and Immersive Gameplay
4. Phase 4 — Expanded Kigali Coverage
5. Phase 5 — Traffic, Pedestrians and City Activity
6. Phase 6 — Performance and Public Beta
7. Phase 7 — Commercial Launch

Phase 1 is complete. Phase 2 is implemented with visual acceptance pending. Phase 2.1 — Visual Quality Refinement is the active milestone within Phase 2. Phases 3–7 are pending.

The owner must approve any renaming, reordering, removal or introduction of major phases and advancement to the next major phase. Subphases and technical tasks are allowed within approved phases. Preserve geographical accuracy, performance and existing functionality. Create local Git checkpoints after verified milestones. No GitHub push or deployment without approval. Bike NYC remains the technical and visual benchmark. KGRide remains an independently developed product of Arkon Studio.

ROADMAP.md contains the authoritative approved sequence and status.

Develop locally. Obtain explicit approval before pushing to GitHub or publishing.
Keep the simulator independent. Bike NYC and its offline mirror are references for rider experience only. Do not copy their code, models or other assets.
Use TypeScript, Vite, native Three.js and Python. Prefer free geographic sources and preserve attribution and data licenses.
Read ARCHITECTURE.md and ROADMAP.md before changing data contracts. Edit the compiler and regenerate public/world instead of editing JSON directly. Keep raw extracts and local packages under ignored data/.
Run npm run build and the browser checks in README.md after changes. Report actual verification and limitations. Update the roadmap when a milestone changes.
