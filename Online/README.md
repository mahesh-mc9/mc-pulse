<div align="center">
<img src="ui/mark.svg" width="86" alt="MC Pulse"/>

# MC Pulse Online

**Personal finance · INR and IST · Standalone HTML**

[MIT License](LICENSE) &nbsp; · &nbsp; [Privacy](PRIVACY.md) &nbsp; · &nbsp; [Financial disclaimer](DISCLAIMER.md) &nbsp; · &nbsp; [Contributing](CONTRIBUTING.md) &nbsp; · &nbsp; [Security](SECURITY.md) &nbsp; · &nbsp; [Third-party notices](THIRD_PARTY_NOTICES.md)

</div>

## Start here

**[Download Online HTML](https://github.com/mahesh-mc9/mc-pulse/releases/latest/download/MC_Pulse_Online.html)** · [Practice with fictional data](https://mahesh-mc9.github.io/mc-pulse/welcome/demo.html) · [Search the guide](https://mahesh-mc9.github.io/mc-pulse/guide/)

Choose this edition for optional connections. Start with them disabled. Use the local dashboard first, then review what each service receives before connecting.

| I want to… | Start with | What to expect |
| --- | --- | --- |
| Reduce clutter | Home → Simple → Customize | A shorter dashboard with the same financial totals |
| Check next month | Timeline → Next 90 days | Future entries and recurring commitments |
| Inspect a statement | Tools → Import → Check a file | A read-only review before posting |
| Explain a balance gap | Tools → Reconcile → Match file | Opening, unmatched and closing amounts |
| Check my backup | Home → Backup → Verify file | A readability and record comparison for this session |

In Simple mode use **All tools** to reveal hidden workspace tabs. **Advanced** is the default. Select **?** for help without leaving the app.

**Building from source?** Jump to [Develop and rebuild](#develop-and-rebuild), then use the [test plan](VALIDATION.md).

This folder is a complete, independent source project. Copy the entire folder to continue developing it. To use the dashboard, open [MC_Pulse_Online.html](MC_Pulse_Online.html) directly in a browser. Includes the full local dashboard, optional AI requests and encrypted WebDAV tools. AI is off until you approve a request.

## Your first session

1. Open the standard HTML in a regular browser profile. A new ledger starts empty. Returning users should keep their original file location and browser profile.
2. Choose **Add an account**. Use a nickname, optional last four digits and the balance just before your first recorded transaction.
3. Try **Add Entry**, or **Tools → Import** for statements. Review dates, signs, possible duplicates and account assignments before posting.
4. In **Home → Daily Cash Flow**, select a bar to inspect a date. Use **Open day** to switch the reporting date.
5. Open **Tools → Safety** and make an encrypted backup before moving the file, replacing a ledger or clearing browser storage.

### Choose a reporting period

The six shortcuts are **Day**, **Month**, **current year**, **current financial year**, **Last 3M** and **All**. The calendar year rolls over on January 1. The Indian financial year runs from April 1 through March 31. Both follow India time. Last 3M covers the three most recently completed calendar months.

Choose **All** to see all dates. The **All dates** menu includes years in your records plus the previous, current and next calendar and financial years, even on an empty ledger. Choose **Other year…** to enter a four-digit year. For a financial year, enter its April start year. Select **Apply** or press Enter. A year without records shows **No entries** and adds nothing to your ledger.

The selected year stays fixed across Home, Breakdown and Transactions. Choose **All** again to clear the date selection. Account, category and search filters remain in effect.

## Develop and rebuild

Use a recent Node.js version. The build and local preview use built-in modules and the included vendor files. No package download is required. Run commands from this folder.

| Command | Purpose |
| --- | --- |
| `node serve.cjs` | Preview the current source at http://127.0.0.1:4176/. Refresh after edits and press Ctrl+C to stop. Windows users can run Start-Pulse.cmd. |
| `node build.cjs` | Recreate the standalone HTML in this folder. Direct edits to the generated file will be replaced. |
| `node build.cjs --check` | Compare the source build with the existing release without writing it. |
| `node tests/run.cjs` | Run finance, scale, isolated rebuild and local preview checks. The preview check needs loopback access. |
| `node tests/browser.cjs` | Exercise the workspace on mobile and desktop with fictional data, mixed-file imports and an encrypted HTML round trip. |
| `node tests/finance.cjs` | Check reconciliation, refunds, transfers and recovery in the browser. |

The browser suites use installed Microsoft Edge and Playwright Core. If Playwright Core is outside the module path, set the PW environment variable to its directory. Tests use separate browser profiles. The AI checks use simulated responses and send no data to a model.

Run `node tests/release.cjs` for the combined release checks. Run `node tests/periods.cjs` to check year and financial-year rollovers, archived dates and layouts. Run `node tests/pages.cjs` for the desktop and mobile page sweep with empty and populated ledgers. Run `node tests/quality.cjs` for fresh-profile checks, chart and worker parity, motion modes and reload. Run `node tests/performance.cjs` for date and scroll measurements. See [validation notes](VALIDATION.md) for interpretation.

## Editing guide

| Path | Contents |
| --- | --- |
| `src/` | Ledger model, storage, statement readers, projections, merchant rules, search, calendar, planning, recovery and reporting |
| `ui/mark.svg` | Shared artwork for the header, tab icon and touch icon within this edition |
| `src/engine.js` | Background cash-flow aggregation and on-device performance tests |
| `styles/depth.css` | Spatial layers, adaptive rendering and accessibility |
| `ui/shell.html` | Document, icons, policy and insertion points for scripts and styles |
| `ui/dashboard.js` | Dashboard layout, charts, navigation and interactions |
| `ui/bridge.js` and `ui/mount.js` | Connection between the dashboard, finance records and tool screens |
| `styles/` | Interface styles, appearance palettes, glass surfaces and motion |
| `vendor/` | Bundled PDF and Excel readers and license |
| `tests/` | Test scripts and fictional sample generator |
| `project.json` | Script order, edition name, preview port and output filename |

## Data and backups

Browser records are independent of the source files. This edition uses `mc-pulse-online-v1` in IndexedDB. A browser profile, a direct file and a localhost preview can have separate storage. Use fictional data in the development preview. Keep your normal browser and file location for daily use.

Before moving records, export encrypted JSON from the source dashboard. Back up the destination first. Use **Tools → Safety → Review backup** to compare counts and totals before restoring. Restore replaces the target ledger. Portable HTML creates an encrypted snapshot. Export again to include subsequent edits.

## Optional connections

Use **Home → Online · Tools + AI → AI**. Supply a running local model or a browser-compatible HTTPS gateway. Review the destination and exact text before sending. Anything you type is shared with that provider. Only attach totals when needed. Replies are drafts and cannot change the ledger. Connection logic lives in `src/assistant.js` and WebDAV sync in `src/sync.js`.

## Work with the updated dashboard

| Task | Steps |
| --- | --- |
| **Review a past year** | Choose **All → All dates → Other year…**. Pick a calendar year or enter the year the FY starts. Open **Transactions → Entries & imports** or **Merchants**. The Dashboard filter follows your selection. Choose Month for a separate monthly view. |
| **Read a statement** | Check the numeric date order. Choose the worksheet if prompted. For two-digit years, confirm a century or review mixed years individually. Compare the parsed date range and amounts to the source. |
| **Match two bank files** | Import each file and inspect possible transfers. New matched transfers retain both source rows. Open the transfer to restore the original pair, or roll back one import in Recovery to retain the other side. Legacy transfers without their original pair need manual review. |
| **Match a return** | Open Refund beside a purchase. Choose whether to preserve the credit’s classification, reduce merchant spending or treat it as reimbursement income. Check cross-month refunds by posting date. |
| **Avoid duplicate bills** | Use **Scheduled this month → Post**. If an existing payment matches the month, account, type and amount, choose **Link payment**. Only post separately for another real charge. |
| **Explain or adjust a forecast** | Open **Financial Command Centre → Explain cash** for the account breakdown. **Assumptions** controls the 30–365 day horizon, merchant and category alerts, working hours, investment scenario, spending thresholds, card usage target and backup reminder. |
| **Share with an accountant** | Choose **Financial Command Centre → Accountant report**. Confirm the exact start and end dates. The XLSX contains Summary, Monthly, Accounts, Categories, Allocations and Entries. Net movement and category totals must reconcile before export. References and notes are optional. The file is readable and includes names and amounts. Check it before sharing. |
| **Review loans and tax** | Enter current principal and optional original principal. Select the loan in the prepayment simulator. Enter annual tax estimates for each FY yourself. The archived FY 2026–27 example is unverified and does not roll forward. |
| **Present privately** | The eye control blurs selected values. Press **Ctrl + Shift + H** for an opaque shield, then **Resume** to return. Use the encrypted lock for unattended devices. |
| **Find a record** | Use **Tools → Search** for transactions and related accounts, holdings, loans, policies and goals. Use **Ctrl + K** to jump to a page. |

**How to read totals.** Cash now excludes cards and future postings. The monthly overview includes cards and all entries through the displayed month end. A cash-flow chart shows gross receipts and payments. The accountant workbook offsets refunds against expenses on the credit date. The 24-month projection includes future entries and schedules, assumes recorded loan payments cover modeled EMIs first and uses your investment return assumption. Unscheduled income and costs are unknown.

**Before upgrading**, use the old file to export a full encrypted backup. Verify it and save a copy of the old HTML separately. If using incremental storage, switch to full saves first. Close other tabs. Open the new HTML using the same browser profile and path. Check account and entry counts, the last recorded date and closing balances. If storage appears empty, use **Tools → Safety → Review backup** before any restore. A full restore replaces the current ledger. Keep both versions and independent backups until the new ledger reconciles. To roll back, preserve a fresh export, then use the older HTML with its matching pre-upgrade backup in a separate browser profile. Avoid writing into the current ledger from two versions.

**Automatic sync** requires an encrypted full ledger. An archive for a single FY cannot be the sync target. Review changed remote snapshots before accepting them. Local restores disconnect automatic sync. Use a separate WebDAV file for each independent ledger.

## Workspace guide

Open **Home → Tools** or press **Ctrl + K**. The new sections work with the same local accounts and entries as the original dashboard.

| Area | How to use it |
| --- | --- |
| Smoothness | Choose **Display → Display options**. Adaptive is the default. Ultra enables all effects. Balanced reduces scaling and highlights. Efficiency pauses additional decoration. Reduced motion keeps surfaces still. System reduced motion still takes precedence. Display tracks recent frame intervals. Run performance test samples a short animation and a separate synthetic grouping task. |
| Financial review | In **Review**, enter payday, protected cash, monthly essentials, contribution, return and inflation assumptions. Use Test purchase for a temporary scenario. Pay-cycle estimates use today. Month closing and fee checks use the selected report month. A locked month must be reopened to change its entries. A full restore replaces locks along with the ledger. |
| Household | Under **Personal**, set an owner on each account. Split a bill equally, record repayments and maintain a tax document checklist. These trackers do not post ledger transactions. Household profiles are reporting groups in one database. |
| Card comparisons | In **Cards**, configure billing days, spend exclusions, rewards, point redemption, limits, validity dates and source for each card. Compare purchase estimates for a merchant. A matching merchant rate replaces base cashback. Points are additive. Configure only rewards that can be combined. The monthly cap is shared by both. Log actual rewards to compare with estimates. Current limits are used for historical ratios. |
| Statement inbox | In **Import**, drop CSV, Excel, PDF or OCR text files. Select a fallback account. A batch can contain several files. For workbooks with multiple sheets, choose the sheet containing transactions. Balance checks assume chronological posting order. Verify uncertain rows, skipped files, categories, dates and debits before posting. **Safety → Imported files** offers rollback by file for new batch imports. |
| Workspace | In **Display**, configure density, open the command palette or change panel order, visibility and width in the Financial Command Centre. Use the focus icon on panels to expand them. Escape leaves focus. Open the ledger with over 300 matching items to use windowed scrolling. Select a row for details. |
| Recovery | **Safety** provides recent recovery points, backup comparison, selective recovery of missing IDs, duplicate review and a financial-year export. Year archives include account and planning context and a subset of entries. Full backups are still needed for migration. |

### Before enabling incremental saves

Full snapshots remain the default. Incremental mode writes changes between base snapshots, replays pending changes on opening and consolidates after six pending saves. Use only the current edition while this is enabled. Older releases can see an outdated ledger and must not edit that database. Switch back to full snapshots and verify a full export before downgrading. Recovery points are browser-local, limited to three rotating checkpoints plus the previous state. Changing the local lock resets older checkpoints.

### Reading image-only statements

PDF.js asks for a password when required. For scanned pages, browser OCR needs a native TextDetector. This distribution includes no downloaded OCR language model. The optional Windows PowerShell helper in `tools/Read-Statement.ps1` uses installed Windows OCR languages for readable, unprotected PDF files where local policy permits running it. It writes **plain text beside the PDF**. Handle that file as private. Open the resulting `.ocr.txt` through Review multiple files. Only lines containing a date, description and two-decimal amount are recognized. OCR rows start unchecked. Confirm every row, amount and direction before posting. Use a bank CSV export when possible.

### Additional checks

Run `node tests/seven.cjs` for the new browser workflows. `node tests/run.cjs` includes change replay, exact matching, month locks, reward exclusions, OCR text parsing, workbook header formats and running balance gaps. These tests use fictional records. A scale check with 100,000 transactions is a data logic test. It does not guarantee browser frame rate for that volume.

### Optional model and quote services

**AI → Check connection & list models** requests the configured service's model list after confirmation. No statement is attached. Ollama, LM Studio and HTTPS chat-completions services can require separate browser access settings. You may also type a model ID manually. A model served locally may depend on a remote provider.

For analysis, choose a task and optionally paste a redacted statement excerpt, card terms or a question. Report totals are off by default. Under **Privacy and estimated cost**, select which figures to share. Read the exact request before sending. Connection failure leaves the local finance tools available. A session history stores up to 30 task summaries and token estimates in memory. The number check flags figures absent from the request. It cannot validate sources or determine issuer eligibility. All responses are drafts. Review the original documents before acting on terms, rewards or offers.

**AI → Rates & valuations** can request an individual quote from a user-supplied HTTPS GET endpoint with browser access. The response format is `{"symbol":"ABC","currency":"INR","price":100.25,"date":"2025-01-02"}`. Prices are per unit. A currency quote only previews the conversion. For investments, choose an asset and confirm the valuation explicitly. No default vendor, API key, live bank eligibility service or market data subscription is included. Network features were tested with simulated responses only.

## License and notices

Copyright © 2026 Mahesh. The [MIT License](LICENSE) permits personal and commercial use, modification and redistribution of original MC Pulse code. Retain the copyright and permission notices when distributing copies or substantial portions. PDF.js and SheetJS Community Edition retain their own [Apache 2.0 notices](THIRD_PARTY_NOTICES.md).

Open **Transactions → Settings → Licenses & privacy** in the standalone HTML to read the terms offline.
