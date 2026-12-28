# MC Pulse · Original audit before the ten-phase update

> **Historical snapshot** · This audit describes an earlier build. Some items below have shipped. Use the [change history](../CHANGELOG.md) for completed work, the [test report](TESTING.md) for measured results and the [roadmap](ROADMAP.md) for open questions.

> Historical baseline. Findings below describe an older build. Consult [current release status](RELEASE.md) for changes and remaining limits.

[Overview](../README.md) · [Release checks](RELEASE.md) · [Offline](../Offline/README.md) · [Online](../Online/README.md)

This review covers both source projects and their standalone HTML files. The period controls and three missing labels are fixed in this release. The findings below them are open. No financial formula, stored balance, entry, backup format or tax rule was changed.

## Fixed in both editions

| Control | How it works |
| --- | --- |
| **All** | Opens the year menu even with zero transactions. Previously the empty ledger disabled the menu. The list combines years found in the ledger with the previous, current and next calendar and financial years. |
| **All → All dates → Other year…** | Enter a four-digit calendar year or the April start year of an Indian financial year. Press Enter or Apply. Escape cancels. A year without entries shows an empty result. Selecting a year never creates records. |
| **All** after selecting a year | Clears the date choice. Search text, account, category and P2P filters still apply. |
| **Current year** | Changes from 2026 to 2027 on 1 January 2027 in India time. The running app checks on focus, return to the tab and once a minute while visible. Active editing or locking can defer refresh. |
| **Current FY** | Remains FY 2026–27 through 31 March 2027. Changes to FY 2027–28 on 1 April. A year explicitly chosen via All stays fixed. Last 3M uses the three most recently completed calendar months. |
| **Loans, ledger and assets** | Missing loan reference dates, transaction sources and asset categories no longer display the word “undefined”. No dates or financial values were invented. |

See the [period controls](../Offline/ui/dashboard.js#L74), [rollover tests](../Offline/tests/periods.cjs) and [Online equivalent](../Online/tests/periods.cjs).

## First fixes to prioritize

These affect the meaning of a number or which records appear. Links point to the shared implementation in Offline. Online has matching logic unless called out separately.

| Priority | Finding and evidence | Recommended change and acceptance check |
| --- | --- | --- |
| 1 · Loan payoff | The [quick simulator](../Offline/ui/dashboard.js#L2661) takes the first eligible loan and stops after 60 iterations or when payments fail to reduce principal. It still labels the result as a payoff. In both source copies, a synthetic ₹12,00,000 principal at 0% and ₹10,000 per month showed **60 months**. The actual division gives **120 months**. The slider stops at ₹20,000 and the setter at ₹25,000. | Choose the loan explicitly. Share the detailed planner’s amortization logic. Show an outstanding balance or a warning whenever a schedule stops early. Test the 120-month example, payments below interest, large prepayments and multiple loans. |
| 2 · Imported dates | [Date parsing](../Offline/src/imports.js#L13) assumes day first for short numeric dates and prefixes two-digit years with 20. Running the parser in both editions turned **31/12/99 into 2099-12-31**. An imported row can therefore disappear from the year the user expects. | Ask for a date format and century when ambiguous. Preview the earliest and latest parsed dates, flag outliers and save confirmed choices per statement layout. Keep unambiguous four-digit dates intact. |
| 3 · Balances and reporting periods | The [dashboard bridge](../Offline/ui/bridge.js#L4) sums every entry, including future ones. The [forecast](../Offline/src/intelligence.js#L2) separates future postings. [Opening the workspace](../Offline/ui/bridge.js#L23) can also reuse a previously selected month when the user came from a year, FY or All. | Show the effective date on balances and distinguish posted from projected cash. Carry the date range into Ledger and Merchants, or show an explicit month choice. Test one future debit, a historical FY and an account transfer on every surface. |
| 4 · Tax and salary comparison | The [tax calculator](../Offline/ui/dashboard.js#L2933) has a fixed **FY26–27** heading and embedded rates and thresholds. Changing the dashboard FY does not update these rules. This audit did not validate tax law. | Version the rules by applicable FY with source and review date. Only offer calculations for verified years. For other years show “Rules unavailable”. An offline release can bundle reviewed updates. Never advance the heading alone. |
| 5 · Transaction filters | [This Week](../Offline/ui/dashboard.js#L4631) includes today minus seven days and has no upper bound. In All it can include eight dates plus future entries. “> ₹1,000” includes exactly ₹1,000. The [bridge](../Offline/ui/bridge.js#L11) marks every linked entry as manual for editing, and the Manual filter reads the same flag. | Define calendar week or label a rolling seven-day window. Bound both ends. Match the amount comparison to its label. Separate entry origin from edit permission. Test yesterday, today, tomorrow, the exact threshold, a typed row and an imported row. |

## Page-by-page improvement list

| Area | Current behavior | Next improvement |
| --- | --- | --- |
| [Home and cash flow](../Offline/ui/dashboard.js#L4222) | The average remains a labelled 14-day average even in 7D. The monthly budget can follow the selected day when viewing a year or All. Some comparisons use the last three months with data. | Show exact comparison dates and missing months. Let users align averages and budgets to the chart, keeping the 14-day baseline available. |
| [Trends and wealth](../Offline/src/live.js#L1) | The 24-month projection uses simplified assumptions for cash, investments and declining debt. A projected reduction in debt can be shown without a matching cash movement. | Use the forecast events for both sides of each payment. Show what is held constant. Test for double counting when an EMI is already scheduled. |
| [Accounts and cards](../Offline/ui/dashboard.js#L2723) | Card ordering approximates a 30-day month and 18 days after the statement. Utilization colors use 30% and 50%. [Card details](../Offline/src/cards.js#L32) already have cycle logic. | Reuse the actual statement and due dates. Mark missing terms as unknown. Make alert levels editable and test February, leap years and month-end billing. |
| [Loans and portfolio](../Offline/ui/dashboard.js#L1650) | Linked loans map to EMI and reuse the current principal as both starting and current balance. The secured view and repayment progress lack the information they need. | Store optional loan type, account, original principal and balance date. Show progress only with a known baseline. Keep existing records valid when those fields are absent. |
| [Breakdown, P2P and categories](../Offline/ui/dashboard.js#L4428) | Some lists show only the largest groups. Quick categories use keyword tests. Small-spend analysis uses ₹500. | Offer all groups with totals and pagination. Allow custom categories, P2P mapping and amount limits. Preview the affected entries before saving any rule. |
| [Merchants](../Offline/src/merchants.js#L3) | There are 28 built-in brand names. Unknown names already fall back to the payee, and user aliases take precedence. | Add a review queue for ambiguous matches, a match explanation and reversible bulk alias edits. Preserve original descriptions and distinguish refunds. |
| [Insights and recurring charges](../Offline/src/insights.js#L28) | The dashboard and Insights use different recurrence criteria. Insights uses a 14-month lookback with 25–35 and 350–380 day gaps. | Share one detector. Show the matched dates, allow exclusions and distinguish a recurring estimate from a confirmed schedule. |
| [Financial Command Centre, Control and Forecast](../Offline/src/intelligence.js#L98) | There are fixed 30- and 90-day windows, spending alert thresholds and a seven-day backup reminder. | Offer selectable horizons and editable alert thresholds. Show the history length and missing data next to each comparison. Keep limits on large projections. |
| [Payday, investments, car, house and goals](../Offline/ui/dashboard.js#L3647) | Buy versus invest assumes 176 work hours a month and five years. Some goal and scenario controls impose fixed minimums, increments or slider ceilings. | Share editable assumptions across calculators and allow precise numeric input outside slider presets. Keep scenarios separate from posted money. |
| [Overview, Ledger and Search](../Offline/src/workspace.js#L151) | Workspace reports have their own month and range. Search previews the newest 50 hits and exports all matches. Large ledgers use a virtual list. | Keep efficient rendering. Let users page through all hits and show the active filters, visible count and full result count together. |
| [Import and Review](../Offline/src/inbox.js#L75) | The workbook reader selects the first sheet. [Review](../Offline/src/review.js#L52) uses fixed candidate windows for refunds and transfers. A cover sheet or delayed transfer can defeat these defaults. | Preview sheet names, column mapping, date order, debit signs and account identity. Offer matching tolerances and review partial refunds or delayed transfers before posting. |
| [Plan and Calendar](../Offline/src/planning.js#L51) | Possible-fee inspection previews 50 matches. Calendar projections have a 730-day guard. | Show total matches, add paging and state when the projection limit is reached. Retain the guard against runaway recurrence. |
| [Personal, documents and vault](../Offline/src/insights.js#L91) | Year limits and FY calculations appear in multiple places. Some renewal and warranty prompts use fixed 2027 or 2028 examples. These are hints, not saved data. | Use the same date utilities as the period bar and relative examples. Distinguish expiry date, statement year and FY. |
| [Settings, Display and motion](../Offline/src/experience.js#L60) | Virtualized rows use a fixed height and pool size. Large fonts and wrapped descriptions could require more space. | Measure visible rows on resize or font changes. Test 200% zoom, keyboard navigation and long account names in every light and dark appearance. |
| [Safety and Recovery](../Offline/src/recovery.js#L56) | Recovery previews a limited number of changes. [Storage](../Offline/src/storage.js) rotates three checkpoints. | Show full counts and a paged comparison, keep bounded storage and offer a complete backup before replacement. Make it clear which copy and edition will receive a restore. |
| [Online AI](../Online/src/assistant.js) and [sync](../Online/src/sync.js) | Provider presets, local discovery conventions, request limits, timeouts and sync intervals are fixed in places. Provider calls were mocked. | Expose connection diagnostics, last successful sync, retry status and an exact preview of what would be sent. Keep connections opt-in and these controls exclusive to Online. |

## What to keep stable

Keep the database identifiers, amount precision, backup format compatibility, duplicate checks and protections against excessively large schedules. The INR, India time and April–March reporting conventions are deliberate product defaults. Centralizing them reduces inconsistencies. Changing a currency symbol by itself would misrepresent existing amounts.

## Verification

| Check | Result |
| --- | --- |
| Standalone page sweep | **396 passed**. 49 Offline and 50 Online view and filter combinations, each at 390 and 1300 CSS pixels, first empty and then with 3,068 synthetic entries. Checked blank content, invalid visible values, page overflow, browser errors, unexpected HTTP requests and AI navigation isolation. |
| Reporting periods | Both standalone files passed simulated India-time year and FY transitions, historical and future records from 1999 to 2100, leap day, manual year selection, reset, keyboard input and touch emulation. The controls were checked at six widths from 320 to 1300 CSS pixels. |
| Existing regression suites | Both editions passed source builds, import and reconciliation fixtures, encrypted backup round trips, planning, recovery, persistence, motion checks and in-memory grouping with 100,000 entries. Online provider tests used mock responses. |
| Limits | This is a route and source review plus targeted interaction tests in Edge. The sweep renders some views programmatically. It does not click every possible action, validate every calculation, exercise every bank format, test live providers or guarantee identical behavior on physical devices and other browsers. |

Reproduce with the [test commands](RELEASE.md) from each project folder. The [Offline](../Offline/tests/pages.cjs) and [Online](../Online/tests/pages.cjs) sweeps use disposable browser profiles. The two failing examples above were separate source probes and are outside the passing regression suites.
