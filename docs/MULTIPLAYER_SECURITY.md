## Phase 3.1 health surface

GET /health returns the service, protocol version, listener URLs and socket path. No tokens, participants, locations, logs or room data. Only the loopback and selected private IPv4 listeners are started by the supported launcher. No firewall, router or TLS changes. Plaintext development use remains limited to trusted networks. Local development port 5173 can serve source and personal test captures. Keep it loopback-only and use 4182 for shared play.

---

# Private development network only

HTTP and WebSocket traffic is plaintext. Use a trusted private network, guest aliases and temporary invitations. Never forward the port. A room code grants entry. A match reconnect UUID is held in page memory and returned only to its owner. Simultaneous reuse is denied. Anyone able to inspect the host or LAN traffic may see secrets and positions. This is unsuitable for public competition.

The old shared pose array remains only for Free Roam. A match recipient gets their own state, coordinate-free membership and phase timing. During search only, other Seekers are visible to Seekers, and opponents require proximity and unobstructed contact. A server-generated region replaces continuous distant tracking. Lost contacts leave the model and map on the next delivered update. No spectator feed, exact clue target, match Locate or client score input. Previously seen positions, predictable starts, teammate communication, stale markers on interrupted links and inference from multiple clues remain possible.

The service checks origin, host, message shape, finite discrete input, sequence, rate and membership. 512-byte messages, a 30-message burst refilled at 20/s, 4096-byte send threshold, heartbeat, 32 rooms and eight seats bound ordinary use. No robust account identity, abuse controls across sockets or denial-of-service protection. Node and the host are trusted. No external audit. See [test scope](FIND_ME_TEST_RESULTS.md).
