<div align="center">

## Where to start

For released files, use [GitHub Releases](https://github.com/mahesh-mc9/mc-pulse/releases). For current checks see [test evidence](TESTING.md). For a new release follow [publishing](PUBLISHING.md). The sections below preserve earlier engineering decisions and benchmark history.
<img src="../Offline/ui/mark.svg" width="80" alt="MC Pulse">

# MC Pulse · Reporting, recovery and glass controls

[Back to the guide](../README.md) · [Offline validation](../Offline/VALIDATION.md) · [Online validation](../Online/VALIDATION.md)
</div>

## MIT distribution

Both source projects include the [MIT license](../LICENSE), [third-party attribution](../THIRD_PARTY_NOTICES.md), [privacy notice](../PRIVACY.md), [financial disclaimer](../DISCLAIMER.md), [security policy](../SECURITY.md) and [contributing guide](../CONTRIBUTING.md). Each standalone HTML also contains those documents and the complete Apache 2.0 license. Open **Transactions → Settings → Licenses & privacy**. The release checks compare notice copies, test an independent rebuild and exercise the reader on desktop and narrow viewports.

## Ten-phase release candidate

| Area | Shipped in the two standalone builds |
| --- | --- |
| ✓ 01 · Accuracy | Shared payoff schedule, future cash separated from current balances, credit classification, split budgets and transfer checks. |
| ✓ 02 · Dates | Calendar and FY rollovers, a portable date selection for Ledger and Merchants, seven-day cutoff, manual source and strict amount filters. |
| ✓ 03 · Statements | Worksheet and date-order selection, century confirmation, previews and reversible new transfer matches. |
| ✓ 04 · Merchants and bills | Alias impact preview, linked return attribution, shared recurring estimates, payment linking and duplicate-cycle checks. |
| ✓ 05 · Planning | Loan selector and optional baseline, secured loans, actual cycle dates, FY-specific manual estimates and investment history. |
| ✓ 06 · Command Centre | Editable horizons and planning defaults, cash explanation, forecast comparison and six-sheet XLSX export. |
| ✓ 07 · Interaction | A new dot-free MC mark, raised glass controls, independent appearance and theme, scaled ledger rows and a keyboard privacy shield. |
| ✓ 08 · Recovery | Restore comparisons include changed records by collection, account opening totals, principal, holdings and logs. Undo tracks investment, rate, net worth and benchmark logs. Selective restores reject unsafe linked payments. |
| ✓ 09 · Privacy and sync | Opaque presentation mode in both editions. Online rejects partial and plain files during automatic sync, requests confirmation on remote replacement and disconnects on local restore. |
| ✓ 10 · Release | One test command per project, source parity checks, independent builds, empty release vault verification, updated screenshots and publishing instructions. |

**Scope.** Tests use fictional data in disposable Edge profiles. They do not certify the app for tax filing or every bank statement. Physical phones, real external providers, live WebDAV servers and issuer-specific rewards remain unverified. The legacy tax example is for reference. No verified annual tax rule pack is bundled. Comparisons use the estimates you enter. Imported rows and legacy transfers still need review.

From either project directory, run `node tests/release.cjs` with Node, Edge and Playwright Core available. This runs the build comparison, common file comparison when the sibling project is present, unit checks, the release interactions and the existing browser, finance and performance suites. Online also simulates remote sync. The browser suite opens actual HTML files. No real financial records are required.

See [publishing and integrations](PUBLISHING.md) before making a repository public. The [original audit](AUDIT.md) describes the earlier baseline.


## Measured on these builds

Set up with Edge in a disposable profile at 1300 × 850 CSS pixels and 3,068 fictional entries. Each edition exercised 16 date changes followed by three scrolling passes. Timings are specific to this run.

| Measurement | Offline | Online |
| --- | ---: | ---: |
| Median date handler | 6.5 ms | 7.2 ms |
| Slowest date handler | 8.2 ms | 9.1 ms |
| Median time to second animation callback | 33.5 ms | 33.3 ms |
| Longest time to second animation callback | 49.7 ms | 50.2 ms |
| 95th percentile scroll interval | 16.8 ms | 16.9 ms |
| Longest scroll interval | 33.4 ms | 33.4 ms |
| Scroll intervals over 50 ms | 0 / 430 | 0 / 430 |

One Online date change took 50.2 ms across two animation callbacks. This measurement is separate from individual scroll intervals. Counts of 100,000 entries refer to in-memory tests. Phone layouts and touch use browser emulation. The tests do not guarantee a particular frame rate or validate every possible action.

The page sweep covered 49 Offline and 50 Online view and filter combinations on two viewport widths, empty and populated, for 396 checks. The interaction tests also exported an XLSX and read back the amount and default fields. Both release HTMLs matched their respective sources and contained no personal vault.

## Reporting periods

The six shortcuts keep the current calendar and Indian financial years visible. **All → All dates** lists the calendar and financial years found in the ledger, including past and future transactions. The menu remains available without records and includes adjacent years. Choose **Other year…** for an unlisted calendar year or a financial year starting in April. A year choice also sets the year comparison in Trends. The financial year starts on April 1 in India time.

## Original motion and depth features

| | Improvement | What to look for |
| :--- | :--- | :--- |
| ✓ 01 | Selective updates | Moving through days retains the hero, the activity orb and the cash-flow chart. Changed labels, paths, amounts and rows update in place where possible. |
| ✓ 02 | Liquid glass rendering | The background light field, refractive edges, shadows and wave highlights use separate layers. Scrolling surfaces avoid repeated full-background blur. |
| ✓ 03 | Spatial depth and motion | The water plane responds to scroll speed and direction. The activity orb moves independently. Cards fade back in when scrolling reverses. Pressed buttons settle with a damped spring. |
| ✓ 04 | Background calculations | An inline worker builds day and month cash-flow totals with both P2P settings. The UI can calculate directly while results are pending or a worker is unavailable. Stale results are discarded. |
| ✓ 05 | Adjacent dates | In supported browsers idle time prepares neighboring days or months. The cache holds at most seven detached views and clears on data changes. |
| ✓ 06 | Motion preferences | Ultra, Adaptive, Balanced, Efficiency and Reduced motion share the existing look and density choices. Saved Full and Lightweight preferences map to Ultra and Efficiency. |
| ✓ 07 | Performance tools | **Tools → Display** shows recent animation intervals and live samples. **Run performance test** runs a four-second animation and times a separate 100,000-row synthetic grouping task without adding ledger entries. |

## First use and identity

**The new mark** joins the M and open C as interlocking glass strokes. The header, browser icon, touch icon and documentation use the same vector artwork. Each project carries its own copy.

**New profiles** start with zero accounts and transactions. Add an account, review a statement or restore a backup. A manual first entry can create Cash. The code never inserts the test fixture into an ordinary release. Assets, debts, goals, pay, recurring items and the split bill start without fictional amounts. Car and house examples are collapsed, optional scenarios. Editable rates and durations are calculator assumptions.

**Existing profiles** retain their database names, account IDs and stored values. An amount saved in an earlier version might be genuine even if it resembles a template amount. Review existing planning inputs before relying on a projection. No guesses are used to erase saved data.

## Bugs fixed

- Changing dates rebuilt the orb, interrupted the water motion and sometimes left an inspected date selected. Selection now tracks the new date after navigation.
- A fixed threshold flattened the orb after consecutive outflows. Fill follows transaction activity, with the exact count still shown.
- Placeholder bank and loan names, an example salary jump, seeded commitments and fixed statement coverage dates could appear in an empty dashboard. The relevant sections now read the ledger or request setup.
- A default bill split and a hard-coded cash buffer could imply money owed on an empty ledger. Both start at zero.
- Blank pay could result in invalid percentages or a reassuring affordability label. Missing inputs now prompt setup or use guarded calculations.
- The logo and orb had competing edge treatments at phone width. The orb shadow now follows its circular edge.

## Earlier motion benchmark

Installed Microsoft Edge, headless, 1300 × 850 CSS pixels. Each run loaded one standard HTML in a temporary profile with 3,068 fictional transactions, stepped through 16 date changes, then scrolled down and back three times. Lower is better.

| Metric | Offline before | Offline after | Online before | Online after |
| :--- | ---: | ---: | ---: | ---: |
| Median date handler | 18.9 ms | **8.6 ms** | 18.2 ms | **7.7 ms** |
| Median to second frame callback | 75.1 ms | **33.7 ms** | 70.7 ms | **34.8 ms** |
| 95th percentile scroll interval | 33.3 ms | **16.9 ms** | 33.3 ms | **16.9 ms** |
| Scroll intervals above 50 ms | 8 / 362 | **2 / 425** | 6 / 376 | **1 / 426** |
| Longest scroll interval | 283.6 ms | **83.3 ms** | 266.7 ms | **83.3 ms** |

The scroll median remained 16.7 ms. A few long intervals remain. The 95th percentile time to the second callback was 50.9 ms Offline and 75.2 ms Online. The two-callback measurement includes browser scheduling and cannot tell when pixels reached a physical display. These are individual regression runs, not guarantees for other devices.

## Reproduce the checks

Run inside each edition with Node.js. Browser tests expect an existing Microsoft Edge and Playwright Core environment. Set `PW` to the Playwright Core module directory when it is outside the module path.

```sh
node build.cjs --check
node tests/run.cjs
node tests/quality.cjs
node tests/periods.cjs
node tests/pages.cjs
node tests/browser.cjs
node tests/finance.cjs
node tests/seven.cjs
node tests/performance.cjs
```

- The scale test uses 100,000 entries in memory. The end-to-end browser fixture is smaller.
- The import checks include CSV, Excel and text PDF files. Encrypted portable HTML, backup transfer, reconciliation, rollback and reload are tested with fictional data.
- Web connections use simulated replies. Live providers, every bank's protected PDF, Windows OCR under local script restrictions and physical phones are outside this test coverage.
