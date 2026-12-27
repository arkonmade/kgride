## Phase 3 local foundation

[Find Me and private Wi-Fi instructions](MULTIPLAYER_PLAYTEST_GUIDE.md). Private competitive invitations are locked during rounds and results. Free Roam has its previous guest lifecycle. Old scope notes follow.

---

## Phase 2.2 supersedes the original prototype instructions

Use [the current lobby and connection guide](MULTIPLAYER_DISCOVERY.md). The earlier two-client proof did not establish physical usability. A normal Play Online action now chooses an available local public room. Private hosts can choose AI density on or off for the whole room. Positions are still client-authored and screened by the server. Current codes use 18 hexadecimal characters, are opaque bearer invitations and expire with the last guest. No account recovery or public deployment.

---

# Phase 2.1 | Private room experiment

## Start locally

Run `npm ci`, `npm run build` and `npm run rooms`. Open [the room page](http://127.0.0.1:4182/?meet&ride&activity=off). Choose an alias of 1?14 letters, digits, spaces, underscores or hyphens starting with a letter or number. Select a ride and start. Use Invite and open the generated private link in a separate browser window. Choose a second guest name and Join room. Opening the original page twice creates separate rooms. Use C for chase and W to move. Magenta dots indicate bearings, clamped to 34?144 map units so the arrow cannot hide a close guest. The numeric suffix identifies each connection.

Spawn pairs face each other on KG 2. Stay within 184 m of the meeting point. KG 680 and KG 676 provide turns. Pause to select AI density locally. AI defaults off in invitation URLs and is independent on each device. Remote riders do not collide. Stop completely before changing rides. Reset returns to the assigned spawn. Closing the last connection expires the link. Reloading the host's bare URL creates a fresh room.

## Two physical devices (unperformed)

Use only a trusted private test network. Stop the loopback rooms process first. Run `npm run rooms -- --lan` and open the printed network address with `/?meet&ride&activity=off` on the host. Use the LAN address for both players because localhost on the phone points to the phone. Copy the invitation field manually if browser clipboard access is unavailable. Verify joint steering and throttle, camera changes, names, map, turns and departure. Stop with Ctrl+C. No port forwarding or public deployment. Plain HTTP and WebSocket lack transport confidentiality. Keep invites private and avoid personal names.

## Authority and limits

One ws server attached to local Vite preview. Server chooses random 128-bit invitation capabilities, connection IDs, eight spawn slots, membership and departures. Up to 32 transient rooms. Origin check against Host, 512-byte limit, timed joins, ping timeout, bounded send queue and rate allowance of 20 messages/s plus a burst of 30. Names are restricted and rendered as text. The URL fragment carries the invitation. No physical GPS or account access.

Movement is client-authored. Server checks vehicle ID, finite coordinates and heading, bounds, lean, steering and a replenishing travel allowance capped at 5 m. It allows a reset to the assigned spawn. It does not simulate terrain, acceleration, collisions or fair outcomes. Forged plausible paths, relayed invites, room flooding, abrupt resets and guest impersonation remain possible. No competitive use. Guests interpolate toward 10 Hz snapshots with shortest-angle yaw and client terrain height. No reconnect persistence or authoritative AI. Labels may appear through scenery.

## Evidence

With rooms running, use `node tools/pair.mjs`, `node tools/roomLoad.mjs` and `node tools/roomDelay.mjs` separately. [Aline](http://127.0.0.1:5173/data/pair-a.png) and [Kato](http://127.0.0.1:5173/data/pair-b.png) were independent browser contexts with actual WebSockets and AI off. [Continuous split-screen](http://127.0.0.1:5173/data/pair.webm) sampled both live windows, including UI, over 9.529 s with 52 decoded frames. Sampling is slower than gameplay. IDs persisted through movement. Tests checked reciprocal categories, name, changing map pixels, another isolated room and removal on departure.

Two 800?530 contexts measured 21.2 / 31.5 / 35.7 ms frame p50/p95/p99 in one client over 120 intervals before recording. One input-to-observed-motion sample was 244 ms including acceleration, snapshot timing, interpolation and polling. Eight separate scripted sockets in one room, without rendering, averaged 9.35 updates/s over 11.77 s. Per client about 3554 bytes/s down and 322 bytes/s up in JSON payloads excluding transport. One full five-second server window used 47 ms process CPU and 74.56 MB RSS including preview. Ninth guest, bad invite, unsafe name, unknown vehicle, malformed JSON, invalid positions, teleport and burst were rejected. A separate two-socket test delayed delivery by 120 ms and dropped every fifth application snapshot (8/41). Median observed delay was 186 ms and the final position arrived. Actual packet loss, cellular jitter and eight rendered clients remain untested.
