# KGRide · Arkon Studio

## Approved seven-phase roadmap (locked)

1. Phase 1 — Geographical Prototype
2. Phase 2 — Visual Fidelity and Engine Maturation
3. Phase 3 — Landmarks and Immersive Gameplay
4. Phase 4 — Expanded Kigali Coverage
5. Phase 5 — Traffic, Pedestrians and City Activity
6. Phase 6 — Performance and Public Beta
7. Phase 7 — Commercial Launch

Phases 1 through 3 are accepted. Phase 4 is authorized from 457abf3. The owner accepted the 9.75 km2 engineering baseline at 44e1f60 and authorized Phase 4.6 toward approximately 30 km2, subject to connectivity and measured performance. Phase 5 requires separate approval. Phases 5 through 7 remain pending.

The owner must approve any renaming, reordering, removal or introduction of major phases and advancement to the next major phase. Subphases and technical tasks are allowed within approved phases. Preserve geographical accuracy, performance and existing functionality. Create local Git checkpoints after verified milestones. No GitHub push or deployment without approval. Bike NYC remains the technical and visual benchmark. KGRide remains an independently developed product of Arkon Studio.

ROADMAP.md contains the authoritative approved sequence and status.

Develop locally. Obtain explicit approval before pushing to GitHub or publishing.
Keep the simulator independent. Bike NYC and its offline mirror are references for rider experience only. Do not copy their code, models or other assets.
Use TypeScript, Vite, native Three.js and Python. Prefer free geographic sources and preserve attribution and data licenses.
Read ARCHITECTURE.md and ROADMAP.md before changing data contracts. Edit the compiler and regenerate public/world instead of editing JSON directly. Keep raw extracts and local packages under ignored data/.
Run npm run build and the browser checks in README.md after changes. Report actual verification and limitations. Update the roadmap when a milestone changes.

Phase 4 uses tools/kigali.json for region definitions. Rebuild the connected layer with tools/region.py and keep the public/world pilot unchanged. Run tools/check_city.py alongside both original geography checks. See ARCHITECTURE.md for pinned inputs and directions. Do not check in raw data, local test captures or downloads.
