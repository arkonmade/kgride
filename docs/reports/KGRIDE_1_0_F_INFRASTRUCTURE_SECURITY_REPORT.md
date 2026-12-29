# KGRide 1.0 | F · Local infrastructure

## 1. Executive summary

Separate loopback review service, SQLite backups and integrity checks, host/origin validation and local session checks.

## 2. Objectives and approved scope

Isolate verification, add recovery tooling and measure operating limits.

## 3. Starting project state

Clean main aaf53db. Trusted LAN preview and volatile rooms only.

## 4. Implementation completed

Separate loopback review service, SQLite backups and integrity checks, host/origin validation and local session checks.

## 5. Current user capabilities

Run an isolated review build on port 4183. Operator can snapshot local progress.

## 6. Missing or incomplete functionality

No public edge, HTTPS/WSS, horizontal routing, managed secrets, production observability or large-scale tests.

## 7. Product vision alignment

Protect local iteration without presenting it as internet-ready.

## 8. Architecture and technical decisions

Loopback identity separated from LAN guest mode. Match state remains in memory.

## 9. Before-and-after metrics

8 simultaneous sockets across four rooms. No qualification at 1K, 10K, 100K or 1M.

## 10. Testing methodology and hardware

Local Windows i7-1255U, Node 26.15.1 and Edge automation where applicable. Touch is emulated. No internet load or real phone certification.

## 11. Passed, failed and unperformed tests

Fresh offline install, health startup, wire checks and backup verification passed. Security certification unperformed.

## 12. Visual evidence and reproduction instructions

See [review guide](../LOCAL_REVIEW.md). Start the review service and request /health.

## 13. Known bugs and technical debt

Trust depends on the local machine. No quotas for all endpoints. Synchronous database work shares the match event loop.

## 14. Files created, modified, archived and removed

tools/rooms.mjs, profiles.mjs, localOps.mjs, package.json and LOCAL_REVIEW.md. No historical artifacts removed.

## 15. Git status, checkpoints and working tree

8f6c7c0 local milestone. Evidence checkpoint follows on main. No push.

## 16. Roadmap progress

Package F within the existing authorized programme. Review build only.

## 17. Recommended next steps

Separate ingress, authentication, durable writes and room workers. Validate staging under approved budgets.

## 18. Decisions requiring owner approval

Routine local continuation authorized. Owner approval remains required for external accounts, spending, public deployment and legal commitments.
