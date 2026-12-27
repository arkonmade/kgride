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
