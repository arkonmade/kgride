## Current status

The owner verified all nine Free Roam checks on separate devices. [Checklist and status](PROJECT_STATUS.md). For the competitive mode use the [Find Me guide](MULTIPLAYER_PLAYTEST_GUIDE.md). Locate and unrestricted returns apply only to Free Roam. Original instructions follow for reference.

---

# Meet on KG 2 | Phase 2.2

## Two friends on Windows and a phone

1. Connect the Windows host and phone to the same trusted private Wi-Fi. Avoid an isolated guest network. On Windows open PowerShell in the repository. With dependencies installed run `npm.cmd run build`, then `npm.cmd run rooms -- --lan`. Keep that terminal open. If the room service is already running, use it. To change the interface, stop only that process with Ctrl+C in its terminal first.
2. Read the **LAN game** URL printed on startup. If the machine has multiple private adapters, run `ipconfig` and use the Wi-Fi IPv4 address in `npm.cmd run rooms -- --lan YOUR_WIFI_IPV4`. Use the printed address, including port 4182. Never give a phone a localhost or 127.0.0.1 link.
3. The easiest test is for both friends to open that LAN game URL, tap **Play Online**, enter different aliases, choose rides and press **Play Online** again. A local public room takes up to eight. Confirm the same six-character room prefix and at least two online. Additional guests can be present. A full session leads later public entrants to another available session.
4. For a guaranteed private meeting, only one person chooses **Create Private Room**. Choose traffic on or off and create. Select **Invite**. The friend opens the generated link and confirms **Join Room**. Alternatively the friend opens the same host, selects **Join Room** and pastes the full code or URL. Codes belong to the issuing server. Pasting a link uses its code on the currently open server. Both players creating rooms separately keeps them apart.
5. Open **Players**, then **Locate** beside the friend. Their diamond nameplate and map dot turn yellow. The guide shows distance in game metres and a direction relative to the vehicle. Rotate until it says Ahead. Cross-check the same guest number on the list and marker. Cancel with ×. Other guests are magenta. Cyan square marks the meeting point. Close and distant markers are clamped for readability. Follow the number for distance. The bearing can point through buildings, so follow streets around obstacles.
6. If separated, both select **Players → Return to Meeting Point**. R or Reset uses the same server action in a room. Expect distinct positions. Have one player turn around, drive slowly and let the other follow. Test both camera views. Leave via Players. Check that the partner's count drops, their row disappears and tracking clears.

## Troubleshooting

- If the phone cannot open the page, check the printed address, current Wi-Fi interface, port and whether both devices are allowed to reach each other. A page that cannot load cannot show an in-game error. Keep the firewall enabled. Do not forward ports or create a tunnel.
- If one sees **Solo**, return to the overview and choose an online option. Compare the host and code. **1 online** means nobody else is in that room. Separate valid rooms cannot be inspected to infer which friend you meant.
- For invalid, expired or full invitations, ask the host for the current invitation. After interruption use **Reconnect**. Rejoining gets a new ID. The last disconnect expires the room. Start a new one if necessary.
- Without --lan the server only supports local testing and deliberately gives a code instead of a phone link. Use the same machine in two browser contexts. For local evidence start `npm.cmd run dev -- --host 127.0.0.1` on port 5173. Play on port 4182.
- This uses plaintext HTTP and WS for trusted local development. Keep invitations private and use temporary nicknames. No device GPS is requested. No internet matchmaking.

## Acceptance check

Record elapsed time from the second Join click until the two physical devices see and follow one another. The owner goal is about 30 seconds and at most two actions to locate. Report the device/browser pair, room prefix, count, visible messages and whether following worked. Do not share a live private code or personal details. Physical acceptance remains outstanding.
