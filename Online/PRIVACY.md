# Privacy in MC Pulse

## Before entering a real transaction

Decide where the ledger will live. The hosted dashboard, a downloaded file and a different browser profile can each open separate storage. Try one fictional entry in a disposable profile first. On a shared device, use a separate OS account and keep backup files private.

This notice covers the distributed Offline and Online editions. If someone else hosts or modifies the software, check their policies before entering personal information.

## What stays on your device

MC Pulse stores your ledger in the browser's IndexedDB. The ledger can include account nicknames, last four digits, transactions, merchant descriptions, balances, notes, financial plans, preferences and recovery history. An upgrade can read older settings from browser storage. The editions use separate databases. A new browser, profile, file location or site may open a different ledger.

The standard HTML downloads start without an embedded personal ledger. MC Pulse does not require a project account or send usage analytics to the project maintainers. The Offline edition processes statements locally and disables network connections from the dashboard. Opening a hosted copy still involves the website serving that page.

## Optional connections in Online

- AI requests. Before sending, review the destination, message and selected monthly totals. Your provider receives the approved request and any authentication you supply. Text you paste may contain identifying information. Model discovery contacts the configured service.
- Quotes. The provider receives the lookup URL and any supplied authorization. A valuation you apply can retain the provider hostname in investment history.
- WebDAV. Uploads and synchronization transfer encrypted ledger snapshots, which can include history and settings. The service can observe connection details and file metadata. Once connected, automatic sync checks periodically while the tab is open. Disconnect to stop it. Deleting a local copy does not remove remote copies.

Provider retention, access and deletion terms vary. Review them before connecting. Keep bank passwords, full card numbers, PINs, CVVs and one-time codes out of your records and prompts.

## Storage, sharing and deletion

Local storage is unencrypted by default. Enable the encrypted lock in Transactions → Advanced tools to protect saved records. Store your passphrase separately. The eye control and presentation shield are visual aids.

CSV, XLSX, readable JSON and clipboard copies can expose personal details. A portable HTML includes an encrypted snapshot. Never publish a portable copy, statement, provider token, real ledger screenshot or personal backup in the repository.

Deleting an entry may leave it in undo history, previous saves or exported copies. To remove a local ledger, disconnect sync, stop scheduled folder backups, close other tabs and use the browser's storage controls for the relevant profile and origin. Check the scope first because clearing site data can affect other files and editions. Remove unwanted downloads, clipboard history, scheduled backups and remote files separately. Keep a verified encrypted backup only if you intend to retain a copy.

For a suspected disclosure, follow the [private reporting instructions](SECURITY.md).
