# Arkon Studio | KGRide RC2 private review

Publication is on hold. Phase 7 remains locked.

## Reproduce on Windows

Use the candidate Git checkpoint with the lockfile, Node 26.15.1, Python 3.13.9 and installed Edge. Match checkout line endings when comparing hashes. Run from the root in a clean trusted checkout.

    npm.cmd ci
    npm.cmd run build -- --mode beta
    py tools/release.py
    node tools/beta.mjs
    py tools/unpack.py rc2 --final
    node tools/accept.mjs rc2 --final

The Vite beta mode reads HEAD:index.html through Git. Ordinary development and builds keep the owner's working HTML. Review those differences separately before deciding which shell to publish. The preview probes the production directory on loopback including an injected activity failure. The archive adds release.json with payload hashes and a content version for geography and activity. Compare the printed archive SHA256 against the Phase 6.7 report and repeat from a second build. A matching hash verifies bytes, not publisher identity. Never upload the working directory, test recordings, raw sources, reference images or a development server.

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

Use data/KGRide-6-rc2.zip. The unpacker expects a fresh output directory. Preserve existing evidence before reproducing. Compare each artifact against release.json. Verify the provider notices remain accessible including NOTICE.txt and CREDITS.md. Follow [device checks](DEVICE_TEST_MATRIX.md) and [gate decisions](RELEASE_READINESS.md). Restrict access to authorized internal reviewers. No public or third-party distribution until clearance.
