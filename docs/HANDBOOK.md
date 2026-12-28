# Using MC Pulse

[Home](../README.md) · [Feature index](FEATURES.md) · [Moving to a new file](#moving-to-a-new-file) · [Troubleshooting](#troubleshooting)

## Your first five minutes

Practice in the [demo](https://mahesh-mc9.github.io/mc-pulse/welcome/demo.html) before opening your own ledger. Demo changes disappear on refresh. For a clean walkthrough, use an empty disposable profile and fictional amounts.

1. **Create one account.** Choose **Add an account**, name it Everyday and enter ₹5,000 as the balance before the first payment.
2. **Record a meal.** Use **Add Entry** for a ₹450 expense today. Select Everyday. The account should now show ₹4,550.
3. **Find the payment.** Open **Timeline** and select the report month containing today. Filter to Everyday. Open **Daily Cash Flow** to inspect the day. Selecting a bar leaves the range in place.
4. **Compare a statement.** If the closing balance is ₹4,500, the statement is ₹50 lower. Open **Tools → Reconcile** and review the difference. Check for fees or a missing payment before editing.
5. **Protect your work.** Save an encrypted backup, locate it outside the browser and check it with **Home → Backup → Verify file**. Keep the passphrase separately.

For a shorter dashboard choose **Home → Simple**. Open **All tools** to reveal hidden workspace tabs. **Customize** changes visibility only. The default **Advanced** mode has its own saved layout.

## Moving to a new file

1. Open the original browser profile and file. Record the account count and a recent closing balance privately.
2. Make and verify a full backup. Keep the original file and profile intact. A download request alone does not prove the file was saved.
3. Open the new location. If the correct ledger already appears, avoid reimporting it. If it is empty, use the restore option and review the preview. Back up any existing destination records before replacement.
4. Compare the account count, balances and a recent transaction. Keep a separate recovery copy.

## Troubleshooting

| What you see | First safe check |
| --- | --- |
| Empty ledger after an update | Return to the original file, browser and profile before entering anything. [Recovery steps](FEATURES.md#recovery-and-missing-records) |
| A tab seems missing | Select **All tools** in Simple mode. Older instructions call **Settings** “Advanced tools”. |
| A debit appears twice | Compare the account, date and reference with [import history](FEATURES.md#duplicates-and-import-history) before deleting anything. |
| A bill appears beside its payment | Check whether the payment was linked to the scheduled cycle. [Timeline](FEATURES.md#unified-timeline) |
| An imported month looks wrong | Check day-first versus month-first dates using a known transaction. [Compatibility check](FEATURES.md#import-compatibility) |
| Backup says the lists differ | Check the backup date and later edits. A different order also affects comparison. Keep both copies until reviewed. |


## Get started

[Check browser storage](https://mahesh-mc9.github.io/mc-pulse/guide/#check) · [Practice with a CSV](https://mahesh-mc9.github.io/mc-pulse/guide/#practice) · [Backup and recovery](https://mahesh-mc9.github.io/mc-pulse/guide/#backup)

The hosted Offline dashboard offers **Start fresh**, **Explore demo** and **Restore backup** when there are no accounts or entries. The original v1.0.0 files retain their existing start panel.

| 01 · Download and open | 02 · Review a statement | 03 · Check your plan |
|:---:|:---:|:---:|
| ![Dashboard](../docs/Crystal.png) | ![Import](../docs/import.png) | ![Forecast](../docs/Graphite.png) |

1. **Download one HTML.** Use a download button above. Keep the file in a stable folder. Double-click it in a recent desktop browser with local storage enabled. Microsoft Edge on Windows is the tested configuration.
2. **Create an account.** Choose **Add an account**, give it a nickname and enter the opening balance immediately before the first transaction you plan to record. Use the last four digits to distinguish similar cards. Keep full account numbers, PINs and CVVs out of names and notes.
3. **Record a transaction.** Use **Add Entry** or choose **Import a statement**. Once the welcome panel disappears, find the importer under **Home → Tools → Import**.
4. **Review before posting.** Choose the destination account, check dates, signs, skipped rows, duplicates and categories. Reconcile the closing balance against the statement. A payment between your own accounts belongs under **Transfer**.
5. **Save an encrypted backup.** Go to **Tools → Safety → Encrypted backup**. Keep a separate copy and store the passphrase safely.

<details>
<summary><strong>Which files can I import?</strong></summary>

CSV and Excel work best with a clear header row, date, description and either an amount or separate debit and credit columns. For workbooks with multiple sheets, choose the sheet containing transactions. A text PDF depends on the statement layout. For scanned pages, see the OCR instructions in your edition's guide. Inspect every extracted row before saving.

Use **Tools → Safety → Imported files** to review a recent batch. Check which entries belong to the batch before rolling it back.
</details>

## Explore the dashboard

[Explore all six appearances on the website](https://mahesh-mc9.github.io/mc-pulse/welcome/) · [Desktop detail](../docs/Offline1340.png)

| If you want to… | Open | Try this |
| :--- | :--- | :--- |
| Check a particular day | **Home → Daily Cash Flow** | Pick a bar to inspect its date. Choose **Open day** to change the dashboard. |
| Check upcoming pressure on cash | **Financial Command Centre** | Review alerts, payments, spending and wealth. Focus one panel or reorder it in Display. |
| Find repeated charges | **Transactions → Merchants** | Compare merchant totals, review aliases and open the underlying entries. |
| Plan a purchase | **Tools → Review** | Enter your own assumptions and test a scenario without posting an entry. |
| Compare card benefits | **Tools → Cards** | Supply reward rates, exclusions and caps. Compare estimated benefits with actual rewards. |
| Review shared costs | **Tools → Personal** | Assign owners, split bills and track repayments. |
| Find a page quickly | **Ctrl + K** | Type a command or search the ledger. Use **Escape** to leave focus. |

### Choose a reporting period

The six shortcuts are **Day**, **Month**, **current year**, **current financial year**, **Last 3M** and **All**. The calendar year rolls over on January 1. The Indian financial year runs from April 1 through March 31. Both follow India time. Last 3M covers the three most recently completed calendar months.

Choose **All** to see all dates. The **All dates** menu includes years in your records plus the previous, current and next calendar and financial years, even on an empty ledger. Choose **Other year…** to enter a four-digit year. For a financial year, enter its April start year. Select **Apply** or press Enter. A year without records shows **No entries** and adds nothing to your ledger.

The selected year stays fixed across Home, Breakdown and Transactions. Choose **All** again to clear the date selection. Account, category and search filters remain in effect.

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

## Make it yours

| 🟢 Crystal · Daily Pulse | ⚫ Graphite · Command Centre | 🟣 Aurora · Merchants |
| :---: | :---: | :---: |
| ![Daily outflow](../docs/Crystal.png) | ![Cash and upcoming payments](../docs/Graphite.png) | ![Purchases and refunds](../docs/Aurora.png) |

*Fictional records shown at phone width. Each appearance supports both light and dark mode.*

Choose **Crystal**, **Graphite** or **Aurora** on Home. Use the theme button to switch brightness and the hero swatches to change the accent. **Tools → Display → Display options** controls spacing and motion.

| Mode | What changes |
| :--- | :--- |
| Ultra | Keeps the full reflections, bubbles and motion on. |
| Adaptive | Starts with full effects and pauses secondary decoration during repeated slow frames. |
| Balanced | Keeps the waves and transitions with quieter highlights and less scaling. |
| Efficiency | Reduces extra effects and avoids page snapshot transitions. |
| Reduced motion | Keeps the glass surfaces still. System reduced motion takes priority. |

**Run performance test** measures a short animation and a separate synthetic grouping task. The ledger stays untouched. For the dashboard scrolling benchmark, see the [test notes](../docs/RELEASE.md).

## Protect your data

> [!IMPORTANT]
> Your working ledger lives in browser storage. Copying a release HTML to another machine does **not** copy your current records. A different browser, profile, file location or preview server may open a separate database. Clearing site data can remove your ledger.

- **Before updating or switching editions**, export an encrypted backup from the original and back up the destination too. Use **Tools → Safety → Review backup** to compare counts and totals. A full restore replaces the destination.
- **Portable HTML** contains an encrypted snapshot from export time. Export again after subsequent changes. Keep portable copies and statements outside the repository.
- **Local calculations** depend on posted entries, enabled rules and the assumptions you set. Review missing periods, uncertain matches, estimates and loan terms. The dashboard cannot verify bank offers or eligibility.
- **Online connections** are optional. Check the endpoint and payload before sending anything. The [Online guide](../Online/README.md) covers setup and limitations.

## Where your data goes

```mermaid
flowchart LR
  A[Statement or manual entry] --> B[Review in browser]
  B --> C[(Local ledger)]
  C --> D[Encrypted backup you save]
  C -. Online only, when configured .-> E[Selected service]
  F[Fictional demo] --> G[Temporary memory]
```

| Environment | Coverage |
|---|---|
| Edge on Windows | Tested desktop workflow |
| Phone-width viewport | Emulated layout and touch checks |
| Other browsers and physical mobile devices | Verify storage and backup recovery with fictional data first |

The [v1.0.0 test report](../docs/RELEASE.md) describes 396 view checks and a separate 100,000-entry in-memory test. Statement layouts vary and scanned PDFs may need OCR. Review extracted amounts and signs.

## Frequently asked questions

<details><summary>What if my ledger looks empty?</summary>

Check the edition, file location and browser profile. Avoid clearing site data. Review a known backup before restoring. Clearing browser storage can erase local records.

</details>

<details><summary>Can I practice before using a bank statement?</summary>

[Open the practice dashboard](https://mahesh-mc9.github.io/mc-pulse/welcome/demo.html), select All, then explore Transactions → Merchants. Use Reset to discard changes. Never use real statements in the demo.

</details>

<details><summary>How do I verify the file?</summary>

In PowerShell, run `Get-FileHash .\MC_Pulse_Offline.html -Algorithm SHA256` in your download folder. Substitute the Online filename if needed. Compare the result with [v1.0.0 checksums](../docs/SHA256SUMS). If they differ, stop and check the release version.

</details>

<details><summary>Do I need an AI provider?</summary>

No. All core features work locally. For optional connections see the [Online setup guide](../Online/README.md). Check the destination, payload and provider terms before sharing anything.

</details>
