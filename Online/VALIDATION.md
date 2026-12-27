# MC Pulse release checks

Testing used local builds, installed Edge and temporary browser profiles with fictional records. No packages were installed. No personal browser database, bank service or external model was used.

## Combined release checks

Run `node tests/release.cjs` from this project. The release tests exercise the 120-month payoff, paired transfer rollback, statement century and worksheet selection, recurring payment protection, six appearances, privacy shield, workbook read-back, forecast settings and recovery logs. Sync tests simulate rejected year archives, plain files, declined replacements and an approved full replacement.

## Distribution notices

The independent build test checks the MIT license and bundled dependency notices against local files. The release browser test opens all seven notice sections at 1360 and 360 CSS pixels. The encrypted portable export test checks the notices survive export.

## Checks performed

- **Page sweep** — `node tests/pages.cjs` checked 50 views and filter states at 390 and 1300 CSS pixels with both empty and 3,068-entry ledgers. Checks cover nonempty content, invalid values in visible text, page overflow, script errors, unexpected HTTP requests and edition-specific AI navigation.
- **Reporting periods** — Tested all six shortcuts, year selection on an empty ledger, custom years, keyboard and touch input, records spanning 1999 to 2100, leap days, India time rollovers on January 1 and April 1, and selection across Home, Breakdown, Transactions and Trends. Checked the controls at widths of 320, 390, 768, 820, 1024 and 1300 CSS pixels.

- **Rendering and interaction** — Day navigation retained the same liquid hero and a single Command Centre launcher with 3,068 synthetic entries. Desktop and mobile tests checked animated amounts, navigation, reduced motion and the liquid orb. The workspace was checked at 1280 and 390 CSS pixels.
- **Financial data** — Unit checks covered balances, transfer direction, calendar boundaries, EMI, splits, credit matching, movement signs, forecast scenarios, loan calculations, returns, mapped columns and undo history.
- **Scale** — Data tests covered 100,000 entries across 100 accounts including 50 cards, 10,000 names, 240 months and 1,000 batch IDs. Browser tests used a smaller 3,068-entry sample and verified that no more than 22 rows were mounted in the windowed ledger.
- **Imports** — Two CSV files, one workbook and a text PDF were imported together. Tests checked the four new records, category correction, count comparison and a portable HTML export that reopened with those records. Header normalization, balance gaps and OCR-format text were separately tested.
- **Recovery** — Tests covered full and incremental writes, replay after reload, record ordering, month-lock rejection, local recovery controls and export comparison. A synthetic encrypted transfer was previewed in the receiving edition before replacing its empty records. Later changes remained independent.
- **Editable source** — Both editions built from copies of their own source without the release HTML or sibling project. Builds matched their standalone file. Editing a stylesheet in a temporary project changed its build. The development servers answered on loopback.

- **Online connections** — Simulated responses covered model discovery, three request formats, preview before sending, text-only replies, service failure and a currency quote. No credentials, statements or financial requests were sent to an external provider.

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

## Earlier benchmark for comparison

On a 1300 × 850 headless Edge viewport with 3,068 synthetic records, 426 scroll intervals measured 16.7 ms median and 16.9 ms p95. One exceeded 50 ms. Median date-handler work measured 7.7 ms over 16 changes, with 34.8 ms to the second animation callback.

The measurement used a generated ledger, repeated backward and forward navigation, then three programmatic scroll cycles. A second animation callback is a responsiveness proxy. It cannot measure when pixels actually reached a screen. Results vary with device, graphics drivers, background load and power mode. Run `node tests/performance.cjs` from the project folder to repeat.

The clean-profile suite checks for injected records, misleading labels, undefined percentages, account setup, statement review, retained chart and orb elements, the selected date, five saved motion settings and the local worker. It compares every generated day and month with the synchronous calculation, with person-to-person transfers both shown and hidden.

## Limits

- The installed Windows script policy blocked the optional OCR helper at runtime. Its syntax and the OCR text import format were checked. Native browser OCR requires TextDetector. An OCR model is not embedded.
- Password-protected bank PDF variants, image-only statement accuracy, real external services, timer behavior while the machine sleeps and every issuer's reward policy have not been verified.
- Supported import formats require recognizable headers or explicit column mapping. Compare opening and closing balances before marking a month complete.
- Incremental saves are optional and require this release to replay pending writes. Switch to full saves before using an older edition. Maintain independent encrypted backups.
- Card comparisons estimate value from entered terms. They do not establish bank eligibility, credit approval or guaranteed rewards.
