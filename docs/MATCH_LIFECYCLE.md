# Server lifecycle

tools/rooms.mjs owns transport. A private Find Me room delegates competition to one tools/match.mjs Match. Player identity, host, readiness and the selected category are server records. The browser consumes the current phase. No client timers change outcomes.

1. Lobby accepts invitations until eight seats including reservations. Changing category clears readiness. Only the host starts with 2–8 connected, ready guests of one category.
2. Countdown resets round fields, assigns a random UUID and rotates Hider by ascending guest ID with wraparound. KG 2 slots put riders on distinct lanes. Controls cannot move them yet.
3. Hiding accepts only Hider movement. Searching releases everyone. Deadlines use server monotonic time. Clients display remaining milliseconds from snapshots with network delay. Search timeout takes precedence over a late hold.
4. Results freeze movement and awards. Server finish only accepts an active phase. Capture credits 100 to the captor, 25 to other eligible Seekers and 10 to the active Hider. Survival credits 100 to the eligible Hider and 10 to active Seekers. Require recent controls and one metre of travel or Hider intent followed by stationary hiding. No credit for disconnected guests or cancellation. No ledger. The result panel shows distance, role and round points.
5. Results and Cancelled double as rematch preparation. Each guest readies again. Host starts or returns everyone to Lobby to change categories or admit new guests. Host Free Roam ends the competition in the same room. Create a new Find Me room to compete again afterward.

Unexpected loss reserves identity for 15 s via a tab-held secret. Use Reconnect without refreshing. Host goes to the first remaining connection. The clock pauses for a missing Hider or last Seeker. Other Seekers can continue. Expiry removes the player and cancels if the Hider is gone or fewer than two remain. Empty matches expire after reservations. Explicit lobby leave waives grace. New arrivals during active rounds or results are denied. Free Roam reconnect continues as a new guest. A departed result row may expire. Results are temporary.
