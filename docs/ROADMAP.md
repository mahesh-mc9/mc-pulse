# What would make MC Pulse feel finished?

[Current evidence](TESTING.md) · [Completed changes](../CHANGELOG.md) · [Contribute](../CONTRIBUTING.md)

The next priority is a responsive first interaction and dependable recovery. These are proposed acceptance criteria. A subjective score is no substitute for passing them.

| Priority | What still needs work | How to know it improved |
| --- | --- | --- |
| 1 · First scroll | Separate browser startup from script, layout and painting. Alternate viewport order and trace the dashboard with each effect isolated. | Repeat ten fresh launches per edition and width on the same hardware. Aim for no first-scroll interval above 50 ms. Retain the hero, orb, motion settings and all six appearances. |
| 2 · Real phones | Exercise Safari on iOS and Chrome on Android with a synthetic ledger. | Verify first scroll, rotation, one-row periods, touch targets, file selection, background resume and restore. Record device and power mode. |
| 3 · Recovery | Test interrupted imports, low storage and damaged backups in disposable profiles. | A failed operation leaves the original ledger usable. A verified restore reproduces entry counts, balances and linked transfers. |
| 4 · Accessibility | Check keyboard focus, screen reader names, chart alternatives and reduced motion. | Complete account setup, date selection, import review and backup without a pointer. Announce selected dates and values. |
| 5 · Statement coverage | Add fictional layouts with ambiguous dates, split debit and credit columns and reversals. | Known totals reconcile, exceptions are explained and repeat imports never silently double the ledger. |
| 6 · First use | Observe a first-time user trying Simple mode with fictional amounts. | They can find a payment, explain a balance gap and verify a backup without outside instructions. |

[Suggest a use case](https://github.com/mahesh-mc9/mc-pulse/issues/new/choose) with fictional examples. Report sensitive concerns through the [security policy](../SECURITY.md).
