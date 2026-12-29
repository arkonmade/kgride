# KGRide 1.0 | C · Persistent local profiles

## 1. Executive summary

Versioned SQLite, session cookies, salted scrypt password storage, one-use recovery keys, registration retaining guest ID, deletion, requests and blocking.

## 2. Objectives and approved scope

Preserve progress through login and restart.

## 3. Starting project state

Clean main aaf53db. Guest room identity expired on process exit.

## 4. Implementation completed

Versioned SQLite, session cookies, salted scrypt password storage, one-use recovery keys, registration retaining guest ID, deletion, requests and blocking.

## 5. Current user capabilities

Start a guest profile, register, sign in, recover credentials and manage friend requests using exact usernames.

## 6. Missing or incomplete functionality

Loopback only. No hosted provider, friend presence, automatic invitations, full moderation or cross-device trust.

## 7. Product vision alignment

Make returning to the game worthwhile.

## 8. Architecture and technical decisions

Profiles remain outside the web root. Only session hashes and recovery digests are stored. Parameterized relational writes and cascading deletion.

## 9. Before-and-after metrics

Schema 1 introduced six logical concerns across five tables. Seven-day local session lifetime. Schema 2 adds two support tables.

## 10. Testing methodology and hardware

Local Windows i7-1255U, Node 26.15.1 and Edge automation where applicable. Touch is emulated. No internet load or real phone certification.

## 11. Passed, failed and unperformed tests

testProfiles used a temporary host and isolated database, duplicate names, wrong origin, guest conversion, login from a new cookie jar, logout, session revocation, key replay, block and deletion. Live browser persistence passed.

## 12. Visual evidence and reproduction instructions

[Local profile](http://127.0.0.1:5173/data/trial-profile.png). Reproduce on loopback with a test-only password.

## 13. Known bugs and technical debt

No Secure cookie over HTTP. Same host ports share the browser cookie domain. No independent threat audit or automatic cleanup for abandoned guests.

## 14. Files created, modified, archived and removed

src/profile.ts, tools/profiles.mjs, tools/testProfiles.mjs, tools/rooms.mjs, src/main.ts and related styles. No historical artifacts removed.

## 15. Git status, checkpoints and working tree

cb71c28 local milestone. Evidence checkpoint follows on main. No push.

## 16. Roadmap progress

Package C within the existing authorized programme. Review build only.

## 17. Recommended next steps

Move identity to a reviewed HTTPS provider and migrate to a networked relational store before external testing.

## 18. Decisions requiring owner approval

Routine local continuation authorized. Owner approval remains required for external accounts, spending, public deployment and legal commitments.
