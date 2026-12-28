## Availability and retries

[Launch procedure](MULTIPLAYER_STARTUP_GUIDE.md). The client and Node service import roomPort, roomPath and protocolVersion from src/protocol.ts. Startup checks each bind before building, uses strict ports and tests HTTP and actual socket upgrades on the selected interfaces. Health is not a match snapshot. A protocol mismatch fails explicitly. Retry keeps valid reservations until the service rejects a stale invite or session. Server restarts discard all state. Gameplay rules and privacy filters remain server-owned.

---

## Current transport and authority

Node 26 runs the existing Vite preview and ws service. No second transport. Free Roam still broadcasts one filtered-by-room array per tick and accepts screened poses. Find Me uses server physics, per-recipient visibility and a tab-held reconnect credential. The socket map routes connections, Match owns competition. Only the room service selects a transition to Free Roam. The UI consumes server deadlines and scores without running a competing phase machine.

See [lifecycle](MATCH_LIFECYCLE.md), [movement](COMPETITIVE_MOVEMENT.md) and [security](MULTIPLAYER_SECURITY.md). Historical notes below apply to Free Roam unless superseded.

---

## Phase 2.2 exception

Local Vite preview and one ws server share in-memory membership across loopback and an optional selected private IPv4 listener. The web client uses the current hostname with the room service port. The HTTP origin must match the host and approved game ports. The server owns transient IDs, grouping, spawn allocation, returns, traffic enablement, membership and per-room broadcasts. Eight slots per room and at most 32 rooms. Keep invitations private. The 512-byte limit, token bucket, coordinate and vehicle checks, motion allowance and heartbeat remain in force.

A client-authored pose can still be dishonest. No authoritative terrain simulation, coordinated AI, traffic collisions between clients, encryption or moderation. Reconnect requests the same key, with a new server ID. A new session requires fresh consent if the room expired. Free roam shares exact game positions only with that room. Future competitive modes must change the server snapshot projection per recipient and role before serialization. Suppress exact poses, derived animation and metadata leaks at source. Disable locate and meeting returns outside authorized modes.

---

## Phase 2.1 | Limited exception

[Room experiment](MULTIPLAYER_PROTOTYPE.md) uses a single ws server and native browser clients. Plain JSON and an in-memory room map suffice for measuring two to eight guests. The Colyseus recommendation below remains a future decision. No production authority, public infrastructure or Phase 3 implementation is implied.

---

# Multiplayer decision | Proposal only

Start with one TypeScript process hosting isolated Colyseus rooms over secure WebSockets. This keeps shared server authority and room lifecycle together. Validate with two tabs, then two phones on different networks before adding infrastructure.

|Option|Benefit|Tradeoff|
|---|---|---|
|Raw WebSocket|Browser reach, one ordered channel|Build rooms, reconnect tokens, serialization and backpressure. Retransmission can delay newer poses.|
|Colyseus over WebSocket|Room lifecycle, matchmaking and synchronized state|Framework dependency. Public synchronized state must never include hidden transforms.|
|Custom authoritative server|Fine control of binary messages and visibility|Consider only after profiling room CPU and bandwidth. Higher testing and maintenance cost.|
|WebRTC|Potential optional peer voice later|Signalling, relay costs and peer trust complicate mobile roaming and hidden state.|

Issue short-lived guest identities. Public matchmaking chooses an open room by region, capacity and mode. Private codes redeem opaque expiring invitation links. Validate origin, session, membership, rate, input bounds and sequence numbers. Simulate at a proposed 30 Hz with server-owned terrain, speed, contacts and outcomes. Send filtered snapshots near 10 Hz. Predict local controls, reconcile acknowledged inputs, interpolate remote Pose values about two snapshots behind. Coalesce stale writes on weak mobile links. On reconnect rotate tokens, expire abandoned seats and send a fresh authorized snapshot. Disable spectator and overview leakage in matches.

One small host is the initial compute cost. Budget bandwidth before selecting a provider. Eight players receiving seven 48-byte states at 10 Hz imply about 27 kB/s outbound per full room or 97 MB/hour before overhead. This is an estimate, with no quoted prices or service commitment. Scale by assigning intact rooms to processes, then add shared discovery only when needed. Measure RTT, jitter, reconnect rates, CPU and egress under load. No networking library installed.
