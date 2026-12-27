# Phase 2.2 | Connectivity diagnosis

## Owner evidence at 7b4b25a

Separate physical devices were used. The owner reported “can not find other players”, rated multiplayer enjoyment 1/10 and requested revision. Phase 1 cleanup is a separate decision.

|Owner rating /10|Previous|Reviewed Phase 2.1|
|---|---:|---:|
|Bicycle appearance|4|6|
|Motorcycle appearance|4|6|
|Rider animation|3|5|
|First-person camera|5|5|
|Third-person camera|3|5|
|Motorcycle handling|3|6|
|Steering and braking|1|6|
|Environment appearance|5|5|
|Interface|7|7|
|Overall gameplay enjoyment|6|6|
|Owner-reported average|4.1|5.6|

No new ratings assigned.

## Reproduced failure paths

1. Two independent starts on the previous room page sent empty keys. The server created two different private keys, each with one guest. The old form had no public meeting session or join-by-code affordance. Identical map views could therefore represent completely separate rooms.
2. netstat showed the actual old room process bound to 127.0.0.1:4182. A separate listener on port 5173 accepted LAN connections. Opening the solo game there did not join the room server. The old client used its current origin for invites and its current host and port for WebSockets. A loopback invite on a phone targets that phone.
3. The old client had no roster, directional guide or named meeting return. Its marker was a bearing at clamped scale. Screen labels disappear when looking away. The old server allocated positions by global connection sequence, without consulting occupied poses. Missing or behind-camera guests were difficult to distinguish from absent guests.

These are confirmed software and configuration failure paths. The two physical devices' original URLs, room IDs, connection logs, firewall rules and Wi-Fi isolation are unknown. No evidence establishes one exclusive owner-side cause. Being on the same Wi-Fi does not override device isolation.

## Checks after correction

The room host now binds loopback and, only with --lan, one selected private IPv4 address. The local interface was 192.168.1.151 during the test. This address can change. No wildcard listener was added. No firewall, router or tunnel changes. A second Edge context loaded the actual generated LAN URL on this computer. It saw the same private code, remote pose and shared traffic setting. This checks the host-side path only.

The first eight slots came from the mapped six-metre KG 2 road. The meeting test sampled the front, centre and rear of each using the live terrain and blocker index. All 24 samples were finite and clear. Initial minimum separation was 4.02 m and absolute grades were approximately 3.7–6.8%. Two initial guests faced each other about 21 m apart. Reciprocal rendering and changing map pixels were observed. No coordinate conversion or tile failure was reproduced at the meeting point. AI vehicles and unusual later occupancy can still obstruct visibility.

See [physical test steps](MULTIPLAYER_DISCOVERY.md) and the [review report](reports/PIVOT_PHASE_2_2_REPORT.md).
