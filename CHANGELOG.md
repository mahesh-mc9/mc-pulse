# MC Pulse changes

[Download the latest release](https://github.com/mahesh-mc9/mc-pulse/releases/latest) · [Upgrade safely](docs/HANDBOOK.md#moving-to-a-new-file) · [Test results](docs/TESTING.md)

## [v1.2.1](https://github.com/mahesh-mc9/mc-pulse/releases/tag/v1.2.1)

- Reduce repeated dashboard work and initialize ledger reads together.
- Improve statement parsing, keyboard chart navigation and first-use guidance.
- Keep failed saves and backup recovery understandable.
- The tagged v1.2.0 downloads remain unchanged. Physical phone validation remains outstanding.

## [v1.2.0](https://github.com/mahesh-mc9/mc-pulse/releases/tag/v1.2.0)

Choose **Simple** on Home for everyday spending or keep **Advanced** for the full dashboard. Customize each layout independently. Use **Timeline** to see payments alongside commitments, **Tools → Import** to check files before importing, and **Tools → Reconcile** to investigate balance gaps. The **?** buttons open the built-in guide. **Backup** shows export age and lets you verify a saved copy.

## [v1.1.3](https://github.com/mahesh-mc9/mc-pulse/releases/tag/v1.1.3)
- Use native scroll timelines for eligible Home panels, with the existing motion fallback and reduced motion support.
- Separate the moving liquid from the fixed glass rim. Prepare nearby SVG geometry at idle and queue chart reveals only where needed.
- Calibrate Adaptive mode against the display interval. Compare first and repeated scrolls with the [phone test](https://mahesh-mc9.github.io/mc-pulse/welcome/scroll.html).

## [v1.1.2](https://github.com/mahesh-mc9/mc-pulse/releases/tag/v1.1.2)
- Cache the glass finish per appearance and prepare adjacent charts between interactions.
- Preserve daily chart rails, update changed values in place and skip offscreen graph animations.
- Reduce speculative work on devices reporting limited memory or CPU capacity. Keep manual motion preferences.
- Add touch regression checks at 360 and 390 CSS pixels. Physical Android and iOS validation remains open.

## [v1.1.1](https://github.com/mahesh-mc9/mc-pulse/releases/tag/v1.1.1)
- Find the searchable User guide in Transactions → Settings or Ctrl+K. Settings replaces the old Advanced tools label.
- Reuse shared layout measurements and prepare nearby panels earlier while scrolling. Keep liquid motion and glass surfaces.
- Measure individual scroll intervals separately from one and two animation callback delays.

## [v1.1.0](https://github.com/mahesh-mc9/mc-pulse/releases/tag/v1.1.0)
- Log a transaction from one line, review the proposed fields, then save.
- Use a single reporting row at phone widths and month shortcuts in the workspace.
- Explore the top five monthly expense categories, with exact category filtering and CSV export.
- Navigate the command palette with arrow keys. Managed errors use dismissible notices. Negative amounts retain their sign in calculations and exports.
- Explore seven guided demo questions, compare themes and check ledger coverage on the hosted dashboard.
- Keep and verify an encrypted backup before switching versions. [Upgrade guide](https://mahesh-mc9.github.io/mc-pulse/guide/#restore)

## Website and documentation
- Added an isolated practice ledger, appearance gallery, illustrated setup and automated checks.
- Preserved the original dashboard URL and all v1.0.0 downloads.

## [v1.0.0](https://github.com/mahesh-mc9/mc-pulse/releases/tag/v1.0.0)
First dual-edition release with statement review, merchant grouping, planning, the Financial Command Centre and optional Online connections. See [test coverage and limitations](docs/RELEASE.md).
