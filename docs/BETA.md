# Arkon Studio | KGRide RC2 private review

Publication is on hold. Phase 7 remains locked.

## Private preview from the project root

Use Python 3.13 on Windows. The two review ZIPs are local, ignored evidence. Keep the original RC2 intact. No installation or extraction needed if they are present.

    py tools/private_preview.py

Open http://127.0.0.1:4188/ for the exact RC2 baseline. Stop with Ctrl+C in that terminal. For the companion run

    py tools/private_preview.py --review

Open http://127.0.0.1:4188/?diagnose=1 in a fresh private tab for local export. Without this option in the URL the collector is off. Compare both builds using the [guide](PRIVATE_BETA_GUIDE.md). The server checks the pinned ZIP, world version and payload hashes before listening. Never override a mismatch. The diagnostic companion has the same world and the committed shell with a build marker.

### Trusted LAN only

Use the same private Wi-Fi on both devices. Run ipconfig on the host and find its active Wi-Fi IPv4 address. Find the phone IP in Wi-Fi network details or use ipconfig on the second PC. Replace both sample addresses below. Use one --allow per trusted internal tester device. The host is also allowed. Remove --review for original RC2.

    py tools/private_preview.py --review --bind 192.168.1.20 --allow 192.168.1.31 --allow 192.168.1.32

On the phone or second PC open http://192.168.1.20:4188/?diagnose=1 with the actual host IP. Use / for baseline. Confirm the address and network again after reconnecting. HTTP offers no encryption or identity assurance. Restrict Windows Firewall to private network and those peers only. Keep firewall enabled. If blocked, check client isolation, network trust and host policy. Do not use a public hotspot, public firewall profile, port forwarding, public tunnel or Vite. Some clipboard or fullscreen features may require HTTPS. Close tabs and press Ctrl+C on the host. Confirm a fresh request fails and remove any temporary firewall exception. Clear site data on borrowed devices.

Future remote review requires separate written approval and distribution clearance. A private VPN with device access rules or an authenticated HTTPS static origin with expiring tester access could serve just the archive. Review access logs and retention, revoke access afterward. Nothing remote has been provisioned.

## Rebuild instructions

For exact RC2 use a separate clean checkout of c41f903 and its BETA.md. For the companion use the 6.8 checkpoint. Use Node 26.15.1, Python 3.13.9 and matching Windows line endings. In a fresh checkout install with npm.cmd ci. Run

    npm.cmd run build -- --mode beta
    py tools/release.py
    py tools/private_preview.py --review

The companion package is data/KGRide-6-review.zip. Verify against the [results](PRIVATE_BETA_RESULTS.md). With both ZIPs present, installed Chrome and Edge, node tools/private_test.mjs runs automated local checks. Keep Git available for HEAD:index.html. The working owner HTML is excluded from beta mode. Never share source folders, development builds or reference files.

## Owner checklist

- [ ] Inspect the attached phase reports, candidate welcome and ride screenshots, street comparison and recordings. Check architectural repetition, crossings, traffic standstills, cyclist overlap and route ends.
- [ ] Complete the physical matrix in PHASE_6_4_REPORT.md. Test both orientations, smaller displays, reduced motion, keyboard-only operation and assistive technology. Verify muted launch, pause, fullscreen, clipboard denial, recovery after airplane mode, shared links and context loss. WebGL 2, module workers and gzip DecompressionStream are required for full functionality.
- [ ] Repeat cold and warm starts, slow network and competing activity. Require tile p95 below 500 ms and desktop frame p99 below 33.3 ms. Investigate stalls above 100 ms and memory growth before signoff.
- [ ] Resolve asset clearances in ASSETS.md including Overture provider notices, elevation attribution and ODbL derivative database obligations. Retain credits and the Three.js license.
- [ ] Review dependency advisories, response headers, privacy and support workflow. Record the approved hash, target and rollback build. Obtain explicit deployment approval.

## Static hosting and rollback after authorization

Use an HTTPS static root with atomic releases and real 404s for missing data. Keep HTML, release.json, world, city and activity.bin revalidated on every use. Cache fingerprinted assets only as immutable for one year. Serve JS modules as JavaScript, CSS as text/css, JSON as application/json and bin as application/octet-stream. Compress text with Brotli or gzip and vary on Accept-Encoding. Preserve binary gzip bytes without a Content-Encoding header because the client decompresses them. Stage the whole archive together, verify hashes and navigation from a clean profile, then switch the root. Retain previous hashed chunks for open tabs. On failure switch back to the complete prior snapshot, invalidate mutable responses, reload clients and retest landing and activity.

Review a same-origin default CSP in report-only mode with explicit worker, data image and dynamic style allowances. Disable framing and MIME sniffing, suppress referrers and restrict camera, microphone and geolocation. Verify WebGL and worker compatibility before enforcing. No new telemetry or account system. Hosts can log IPs and shared virtual coordinates in query strings. Restrict access and minimize retention. Offer voluntary reports through an owner-approved private channel with build hash, browser, device, symptom and reproduction steps. Strip links and personal details from screenshots. No automated submission.

## Review boundary

Use data/KGRide-6-rc2.zip. The preview reads verified ZIP members directly into memory. Preserve existing evidence before reproducing. Compare each artifact against release.json. Verify the provider notices remain accessible including NOTICE.txt and CREDITS.md. Follow [device checks](DEVICE_TEST_MATRIX.md) and [gate decisions](RELEASE_READINESS.md). Restrict access to authorized internal reviewers. No public or third-party distribution until clearance.
