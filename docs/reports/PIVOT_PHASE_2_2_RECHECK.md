# Phase 2.2 follow-up | Local multiplayer recheck

## 1. Executive summary
Discovery and meeting checks passed again. Physical acceptance remains open.

## 2. Scope
Verify the existing room service and gameplay without advancing the roadmap.

## 3. Starting state
Clean a4a6776, local previews active.

## 4. Implementation
Reran existing tests and updated documentation only.

## 5. Capabilities
Public discovery, private invitations, targeting and rejoining are available.

## 6. Missing functionality
No internet matchmaking. Separate phone access remains unverified.

## 7. Product alignment
Checks cover meeting friends and finding the correct guest.

## 8. Architecture
Retained the existing LAN WebSocket service. Confirmed listeners on loopback and 192.168.1.151 port 4182.

## 9. Measurements
Frame p50/p95/p99 in ms, prior → repeat. Two clients 16.5/19.3/20.7 → 33.3/37.2/38.3. Eight guests 16.6/20.4/23.6 → 33.1/37/38.2. Both repeat medians near 33 ms. Host load uncontrolled. No code change or established cause. Minimum spawn separation 4.023 m.

## 10. Method
Windows, headless Edge on one computer, desktop and emulated phone plus six scripted sockets for eight guests.

## 11. Results
All eight spawn probes clear with maximum sampled grade 6.84%. LAN invitation on host, room isolation, public pairing, capacity rejection, rejoin and solo passed. No test failures. No separate phone or human meeting time test.

## 12. Evidence
Run node tools/meeting.mjs then node tools/discovery.mjs with both previews running. [Eight guests](http://127.0.0.1:5173/data/discover-eight.png).

## 13. Limitations
Frame cadence varies considerably. A successful host connection cannot rule out Wi-Fi isolation.

## 14. Files
Added this report and updated docs/PROJECT_STATUS.md. Local screenshots refreshed. No tracked removals.

## 15. Git
Documentation follow-up to a4a6776. See git log -1 -- docs/reports/PIVOT_PHASE_2_2_RECHECK.md. No push.

## 16. Roadmap
Phase 2 pending review. Phase 3 locked.

## 17. Next steps
Follow the [two-device instructions](../MULTIPLAYER_DISCOVERY.md) and record room count and time to meet.

## 18. Owner decisions
Confirm physical connectivity and decide whether to accept Phase 2.2 or request changes.
