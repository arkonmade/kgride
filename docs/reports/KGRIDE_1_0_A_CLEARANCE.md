# KGRide 1.0 | A · Vehicle clearance

## 1. Executive summary

The garage asks the current world and traffic model to validate the proposed body before a paused change.

## 2. Objectives and approved scope

Avoid trapping larger vehicles during a paused change.

## 3. Starting project state

Clean main aaf53db. Landing and reset checks existed but the pause picker accepted a larger body anywhere.

## 4. Implementation completed

The garage asks the current world and traffic model to validate the proposed body before a paused change.

## 5. Current user capabilities

A blocked choice leaves the picker open and asks the player to move to open ground.

## 6. Missing or incomplete functionality

No dedicated clearance for all decorative mirrors, doors or AI shapes.

## 7. Product vision alignment

Keep switching convenient while respecting mapped obstacles.

## 8. Architecture and technical decisions

Use existing carContact and vehicle probes. Preserve original source data.

## 9. Before-and-after metrics

400 tiles and 196,424 samples unchanged. 97 wide-road conflicts without a clear offset remain documented.

## 10. Testing methodology and hardware

Local Windows i7-1255U, Node 26.15.1 and Edge automation where applicable. Touch is emulated. No internet load or real phone certification.

## 11. Passed, failed and unperformed tests

testPassing passed three vehicles at 30 and 60 Hz. roadAudit reproduced existing counts. Automated browser check on KG 609 Street rejected a paused switch to a hatchback and kept the bicycle selected (data/review-clearance.png). Physical testing remains open.

## 12. Visual evidence and reproduction instructions

[Existing audit](../ROAD_ACCESSIBILITY_AUDIT.md). Pause adjacent to a wall and attempt a wider ride.

## 13. Known bugs and technical debt

Some geometric overlaps are intentional. Do not erase mapped restrictions to improve counts.

## 14. Files created, modified, archived and removed

src/garage.ts and src/main.ts. No historical artifacts removed.

## 15. Git status, checkpoints and working tree

afde15f local milestone. Evidence checkpoint follows on main. No push.

## 16. Roadmap progress

Package A within the existing authorized programme. Review build only.

## 17. Recommended next steps

Monitor reproducible stuck cases. Keep source discrepancies in the survey backlog.

## 18. Decisions requiring owner approval

Routine local continuation authorized. Owner approval remains required for external accounts, spending, public deployment and legal commitments.
