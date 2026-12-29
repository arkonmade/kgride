# Free Roam and welcome controls

## 1. Executive summary
Free Roam uses city coverage. Solo and social rides start on the southern approach to BK Arena.
## 2. Objectives and scope
Remove artificial room barriers and improve the opening interface and camera defaults.
## 3. Starting repository state
Clean main at be3b6ca.
## 4. Implementation details
Replaced the browser radius with normal terrain obstruction and the server radius with inside(). Shared eight staggered starts. Enabled third person and adjusted portrait framing.
## 5. Current user-facing capabilities
Bicycle default, C to toggle, movable spotlight, title parallax, magnetic controls, animated place count, animated select field and reduced motion.
## 6. Missing functionality
Native option menus retain platform rendering. No new map or competitive modes.
## 7. Product alignment
Friends can ride together throughout connected playable coverage.
## 8. Architecture and decisions
Shared city JSON import works in Node and Vite. Pack includes city source and manifest. Competitive arena and explicit road closures retained.
## 9. Before and after measurements
Old client limit 184 m and server limit 185 m from KG 2. Two browsers rode over 3 km from that centre, each covering at least 8 m at BK Arena. Smoke callback rates 60.18 desktop and 60.05 mobile emulation.
## 10. Methodology and hardware limits
Local Edge Playwright, software rendering allowed, keyboard and touch emulation. No hardware phone or LAN qualification.
## 11. Passed, failed and unperformed tests
Initial TypeScript iterable error corrected. Smoke exposed stale KG 2 expectation and wrong district fallback. Corrected both. Build, package, smoke, ride, avenue, testMatch, testWire --review and testFreeRoom passed. Avenue reached mapped closure after 983 m. No continuous cross-city multiplayer traversal.
## 12. Visual evidence and reproduction
Run npm run review then node tools/testFreeRoom.mjs. See ignored data/welcome0.png, welcome1.png, room0.png, room1.png, roam0.png and roam1.png.
## 13. Bugs, debt and limitations
Existing large chunk warning remains. Run both clients on the same updated host. Existing separate LAN host was left alone. Free Roam retains client-side obstacle handling and server travel credit.
## 14. Files created, modified or removed
Created src/welcome.ts, src/welcome.css, tools/testFreeRoom.mjs and this report. Updated src/city.ts, flight.ts, garage.ts, main.ts, meet.ts, protocol.ts, tools/rooms.mjs, packageReview.py, smoke.mjs and docs/PROJECT_STATUS.md. No deletions.
## 15. Git checkpoints and working tree
Focused local follow-up to be3b6ca. No public or index.html changes. Review build and captures ignored.
## 16. Roadmap position
Gameplay refinement within current private review.
## 17. Recommended next steps
Physical LAN cross-city ride and reconnect testing.
## 18. Owner decisions and approvals
No new approval required for local review. No deployment or push.
