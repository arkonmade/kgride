# Find Me | Private LAN demonstration

Create a private room in Find Me mode. Two to eight guests use matching bikes or matching motorcycles. The same category removes top-speed and braking differences within a round. In 60 Hz flat-road drills 0–10 m/s took 5.62 s on bicycle and 1.83 s on motorcycle. A bicycle turns in a smaller circle at 2 m/s (0.793 vs 1.024 m). A motorcycle covers ground faster but can overshoot a five-metre hold. Free Roam keeps individual selection and traffic settings.

The arena spans −500 to +500 m on both game axes, a 1 km² square across sixteen existing Kimihurura tiles. KG 2 offers a mapped shared road, junctions, nearby open space and turns behind compounds. The original 25 km² dataset and the separate Free Roam meeting radius remain unchanged. A 20 m approach warning and red map line precede a hard stop. The warning gives reaction time inside the arena. There is no outside grace or teleport. Brake and pivot back. Competitive traffic is off.

A 3 s countdown precedes 45 s to hide and 300 s to search. Seekers see a yellow search circle and distance to its centre. At release and every 20 s the server sends the centre of the containing square and its enclosing radius, rounded up. Cell side = 60 + 12 × floor(seconds left / 20) metres. The initial uncertainty is up to 170 m and late clues are tighter. The Hider knows the next publication time. Old clues do not follow movement. The cue on the rim points toward a distant region. Enter line of sight within 48 m for contact. Seekers must travel at least 1 m and hold within 5 m continuously for 2 s.

## Balance questions

One Seeker has little coverage and may lose a moving target after a turn. Groups can split across streets and use teammate markers to coordinate. A stationary Hider risks successive clues narrowing their location. Equal maximum speed can make an open-road pursuit difficult. Being close to spawn creates immediate danger on release. A completed team capture rewards cooperation. No persistent benefit reduces farming incentives, though token inputs and deliberate disconnects are possible. Round rotation shares the easier role. Record time to first contact, escapes, idle players and voluntary rematches separately for pairs and groups. Tune the constants in src/protocol.ts after human review. Automated runs establish no enjoyment rating.

See [lifecycle](MATCH_LIFECYCLE.md), [movement](COMPETITIVE_MOVEMENT.md) and [playtest](MULTIPLAYER_PLAYTEST_GUIDE.md).
