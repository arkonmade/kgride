# KGRide 4.8 development report

## 1. Executive summary

Smaller runtime meshes preserve triangle order and reduce upload bytes. The end-to-end results are mixed. Warm processing passed the preferred threshold. Cold spawn and frame p99 failed. Hold Downtown and request owner review.

## 2. Objectives and scope

Install permanent reporting, inspect product fit, measure startup and repeated destinations, improve runtime efficiency and preserve the existing 400 tiles. No content expansion or phase change.

## 3. Starting repository state

The local branch opened clean at 8ed2acb. Its tracked tree matched 706c3ce. The latter preserves 290a106, 4befcf8 and 4f9ea95. No remote sync was performed. A separate index.html edit appeared during validation.

## 4. Implementation details

Established the reports, root instructions and status first. Overlapped module worker loading with geography fetch. Prepared two shader variants when supported. Added exact shared-corner indexing, byte finish IDs and index transfer and accounting. The overview now shows the number of matching detail levels against the requested total. Added startup instrumentation, data summaries and named recordings.

## 5. Current user-facing capabilities

The normal flow starts with aerial search and a selectable road. A loading and retry guard protects the cinematic landing. The player can ride with keyboard or touch, look around, follow a compass minimap, change settings, enable audio, restart or share a start. See [application status](../PROJECT_STATUS.md).

## 6. Missing functionality

Downtown and citywide coverage remain incomplete. Search does not provide turn-by-turn guidance. Physical device acceptance, visual parity, accessibility testing with assistive technology and listening tests are outstanding. Phase 5 activity is outside scope.

## 7. Product alignment

The [Bike NYC reference](https://bikenyc.netlify.app/) and its [mirror documentation](https://github.com/markldn/bikenyc-offline) frame the benchmark as open-data cycling with distinct street and aerial experiences. The mirror lists granular curb, tree and roof-color inputs. KGRide uses estimated detail where equivalent evidence is absent. No matched hardware study or visual parity claim.

| Area | Observed result | Acceptance concern |
|---|---|---|
| Welcome and mobile | Search, reduced motion and the start button fit at 390 by 844 | Panel covers much of the map. Small footer links need touch review |
| Aerial and landing | Zoom, pan, rotation, rapid selection, descent and retries exercised | The 25-tile landing wait remains visible |
| Street identity | KG 2 has gates, palms, contrasting curbs, road signs and a graded cockpit view | KG 11 near Petit Stade shows a large bare frontage and repeated window grids |
| Landmarks | Arena roof and adjacent stadium bowl are distinct from above | Site paving and estimated exteriors need local recognition review |
| Cycling and camera | Keyboard riding, slope response, reset, pause and pointer free look available | Touch comfort and motion sensitivity require people on devices |
| Navigation | Search, heading, rider marker and nearby names work | The Turkish Embassy label truncates on a small map |
| Sound | Opt-in Web Audio layers and volume are implemented. Toggle verified | No listening test. Videos omit audio |
| Responsiveness | Warm tiles meet budget | First appearance, landing wait and abrupt switches vary significantly |

## 8. Architecture and decisions

Retained runtime generation and the original appearance. No pack adoption, reduced render scale, near-ring-only readiness or benchmark exclusions. Existing coarse surfaces, centre-first dispatch, cancellation, active tile limits and single installation per frame remain. More granular upload scheduling would need partial-resource cleanup and a measured benefit. See [decisions](../ARCHITECTURE.md).

## 9. Before and after measurements

[Full tables](../PERFORMANCE.md) include all segments, stalls, timings, memory, resource counts and network bytes. Before versus A/B/C in ms, isolated spawn p95 was 815 versus 551/816/887. Warm tile p95 was 176.9 versus 178.5/236.1/220.7. Switching frame p99 was 99.9 versus 99.6/133.6/133.2. Warm mesh p95 fell from 6.59 MB to 4.99 MB. Warm retained peak fell from 98.81 to 82.35 MB. Across cold and warm it remained about 100 MB. The endpoint drew 407906 triangles in 90 calls throughout. A preliminary run before retaining the shader preview measured 590 ms spawn, 155.7 ms warm p95 and 83.3 ms warm frame p99. That single result cannot establish superiority.

## 10. Methodology and hardware limits

Same local 980 by 600 headless Edge route and camera stops. Intel Iris Xe via ANGLE. Fresh browser instances. Source caches and driver warmup outside the browser were uncontrolled. No physical test. The first visible scene is approximated by an animation callback after first draw. Normal welcome rotation and landing were separately timed. The concurrent HTML edit predates the final UI retest, so the UI captures can differ from the committed shell.

## 11. Passed, failed and unperformed tests

Passed TypeScript and production build with the existing Three.js size warning. Exact reconstruction across 14 tile variants reduced the sample from 31380360 to 23879471 bytes. The first browser suite stopped at city during concurrent HTML changes. After restoring the checkbox ID, the full suite exited zero. Verified 8338 borders, 2262 preserved roads, the 430.87 m fixture, 400 loaded centres, rapid destinations, landing, desktop and mobile browser controls, production launch and recovery from 503 and malformed tiles. Five repeated returns held 88 geometries and 20 textures. The access test stopped at the mapped restriction after 998.92 m with 16.8 ms frame p95. Both WebM files played back, with 160 and 175 decoded frames respectively.

Failed the isolated cold and switching gates. The sweep also recorded a 546.4 ms worst rolling tile p95. No new 30-minute endurance rides, real-device acceptance, assistive technology sessions, audio listening panel or hardware GPU timing were performed in 4.8. The two 4.7 endurance results apply to the earlier engine.

## 12. Visual evidence and reproduction

Run npm.cmd run dev on port 5173. Run node tools/views.mjs after48, node tools/explore.mjs 48, node tools/district.mjs east and node tools/demo.mjs phase48-. Use new labels for new captures. Videos record the canvas only. [Overview](http://127.0.0.1:5173/data/phase48-overview.png) | [Ride](http://127.0.0.1:5173/data/phase48-ride.png) | [Remera before](http://127.0.0.1:5173/data/east48Before-view.png) | [Remera A](http://127.0.0.1:5173/data/east48A-view.png) | [Descent](http://127.0.0.1:5173/data/phase48-arrival.webm) | [Free look](http://127.0.0.1:5173/data/phase48-freelook.webm). Local files are intentionally excluded from Git.

## 13. Bugs, debt and limitations

Long delivery delays persist. GPU completion and total worker memory were not isolated. The cache accounts typed arrays plus metadata estimates. Compaction allocates temporary arrays. Synchronous generation can complete after cancellation. One tile can exceed a frame budget. A missing reduce ID in the concurrent HTML edit broke initialization. Restoring the ID allowed city and reduced-motion checks to pass.

## 14. Files created, modified or removed

Created AGENTS.md, docs/PROJECT_STATUS.md, docs/reports/PHASE_4_7_REPORT.md, docs/reports/PHASE_4_8_REPORT.md, src/compact.ts, tools/check48.mjs, tools/start48.mjs and tools/report48.py. Modified docs/AGENTS.md, ARCHITECTURE.md, PERFORMANCE.md and ROADMAP.md under docs, src/main.ts, flight.ts, world.ts and tiles.worker.ts under src, tools/demo.mjs and tools/profile46.mjs. Repaired only the checkbox binding in the separately edited index.html, excluded from staging. No files removed or geographical or licensed asset changes.

## 15. Git checkpoints and working tree

Local runtime checkpoint 56fb6be follows 8ed2acb. Local commits only. The final report commit can be located with git log -1 -- docs/reports/PHASE_4_8_REPORT.md. The separate HTML work remains unstaged.

## 16. Roadmap position

Phase 4, milestone 4.8. No change to the locked sequence. Downtown paused and Phase 5 locked.

## 17. Recommended next steps

Review the existing 25 square kilometres on desktop and phone with real riders. Use cold landing responsiveness and route recognition as the deciding criteria. Avoid another general optimization cycle. If startup blocks play, use a short device-specific trace to decide whether splitting the first terrain and shadow uploads will improve interaction.

## 18. Owner decisions and approvals

Request an explicit owner decision on closing Phase 4 at 25 square kilometres with cold and frame exceptions recorded. The gates remain failed. Do not resume Downtown, advance to Phase 5, push or deploy on the basis of this review.
