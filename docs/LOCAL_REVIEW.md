# KGRide local review | Protocol 3

This package is a single-host testing build. Keep it on the loopback interface. It is not approved for public traffic. No paid dependencies or external accounts are required.

## From the review ZIP

1. Extract to a fresh directory. On Windows with Node 26 and npm installed, open PowerShell there.
2. Run `npm.cmd ci --include=dev` then `node tools/rooms.mjs --review`. Vite and ws are runtime dependencies here. The review ZIP contains built assets only. Do not run npm start from the ZIP.
3. Check `http://127.0.0.1:4183/health` for protocol 3. Visit `http://127.0.0.1:4183/` in Edge. Keep the service open. Leave the network port inaccessible to others.
4. Open My profile and start a guest profile before competing. Guest sessions expire after seven days. Register to regain access after expiry. Use a unique test password, save the one-use recovery key privately and never paste it into support. Signing in to another account does not merge guest records. Registered usernames and best KG 2 times can appear in local rankings.
5. Time trial opens a solo lobby. Use the map to choose green A and amber B or keep the default. Ready up and start. For other modes open Create Private Room, choose matching vehicles and invite a second browser using the room code. Refresh old clients.
6. Press Ctrl+C to stop. Retain the previous build and a backup before upgrades. Never run two services on the same port.

## From the repository

Run `npm.cmd ci --include=dev`, then `npm.cmd run review`. To build a new ZIP from the checkout run `npm.cmd run package:review` with Python 3 and the Windows py launcher. Default `npm start` also binds private Wi-Fi and uses port 4182 with a separate database. Accounts are disabled for non-loopback origins. LAN guests use HTTP and WS without transport encryption.

## Operations

Node SQLite stores versioned local state in the OS home directory under .kgride-4183.sqlite. Schema 1 covers identities, sessions, relations, results and coin/XP ledger. Schema 2 adds tickets and review actions. Startup applies missing versions. Database files, backup copies and staff terminal output are sensitive. Restrict access to the OS account and avoid syncing them.

- Run `node tools/localOps.mjs backup --review` before upgrading. The resulting timestamped database snapshot passes SQLite integrity_check. Protect it separately. No automated retention policy is implemented.
- Run `node tools/localOps.mjs inbox --review` as the local operator. Use `node tools/localOps.mjs review 1 Investigating --review` or substitute Closed. Access depends entirely on OS file permissions. There is no staff web endpoint.
- For rollback stop the service, preserve the entire current database family including any -wal and -shm siblings in a separate protected directory, restore the matching snapshot as .kgride-4183.sqlite into the now empty location and run the corresponding earlier build. Never mix a backup with live WAL files. Confirm health, sign-in and balances. Restoring stale data can restore old sessions, deleted records or balances. Do not treat this as a production recovery plan.

## Release hold

No production environment variables, public routing, certificate setup, external identity provider, automatic backups, production monitoring, isolation across hosts or hosted database have been qualified. There is no safe public deployment recipe yet. A restricted staging deployment would require an approved host, access gateway, TLS/WSS, separate secrets and storage, privacy and moderation policies, verified recovery and load tests. No public infrastructure was purchased.
