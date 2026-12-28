# Start a private KGRide session on Windows

Use Node 26 as tested. Open PowerShell in the repository. On a fresh checkout install dependencies once with `npm.cmd ci`. After each computer restart or when the game terminal has closed, run

```powershell
npm.cmd start
```

Wait for both **READY HTTP + WebSocket** lines. Keep that terminal open for the whole game. This command checks availability, builds the client, starts Vite preview with the room service on port 4182, and verifies the health endpoint and WebSocket upgrade on both interfaces. No separate game tab or second server command is required. Startup takes longer than a page refresh. Ctrl+C ends the session and discards all rooms.

- Host check — [local status](http://127.0.0.1:4182/health) and [game](http://127.0.0.1:4182/). The **lan** field contains the current private URL.
- Second device — connect to the same trusted private Wi-Fi. Open the printed LAN address with port 4182 on both devices. Do not copy localhost or a past session's address to the phone. Avoid guest isolation. No router forwarding, public tunnels or firewall changes.
- Both select Play Online for shared Free Roam. For competition one host selects Create Private Room, Find Me and Invite. The guest opens the link. Select matching bikes, both press Ready and the host starts. [Full playtest instructions](MULTIPLAYER_PLAYTEST_GUIDE.md).

## Troubleshooting

- Multiple private adapters — choose the current Wi-Fi IPv4 from ipconfig and run `npm.cmd start -- YOUR_WIFI_IPV4`. With no eligible private interface the LAN command stops. Only trusted private IPv4 is supported.
- Port occupied — open /health on that port. If KGRide is running, use it. Otherwise identify the conflicting service before restarting. There is no automatic fallback port.
- Web page available but room unreachable — Vite dev port 5173 alone cannot host multiplayer. Start the game command, check /health and use Retry Connection. If the old page itself cannot load, restart then reload.
- Connection interrupted — Reconnect in the same tab. Competitive reservations last 15 seconds on a surviving host. A complete server restart expires all codes. Retry after the room-unavailable message to enter a fresh public session or create a new private room and share its new link. A joining guest needs the new code.
- Different protocol — refresh both devices after restarting the host on the current build. No automatic Solo fallback.
- If host access succeeds and phone access fails, confirm the printed address and trusted network with the network administrator. Successful host probes alone do not prove a phone can connect.

Developer-only evidence links use the separate loopback Vite development server on port 5173. If needed run `npm.cmd run dev -- --host 127.0.0.1 --strictPort` in another terminal. Do not expose the working directory to other devices.
