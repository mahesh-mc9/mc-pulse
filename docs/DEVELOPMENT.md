# Developing MC Pulse

## Build and verify

Each project builds independently with Node.js and its bundled readers. Run from either project directory.

```sh
node build.cjs
node build.cjs --check
node tests/run.cjs
node tests/release.cjs
```

Use `node serve.cjs` for development preview. The browser suites use an existing Microsoft Edge and Playwright Core setup. The [release notes](../docs/RELEASE.md) list the commands, measurements and limits. The [original audit](../docs/AUDIT.md) records the earlier baseline.

**Publishing** · Read the [publishing checklist](../docs/PUBLISHING.md). Review the staged file list and check that both release files contain an empty embedded vault. Publish the two source projects, the standard builds and these docs. Never replace a release with a personal export.

## Hosted Offline build

Run `node welcome/host.cjs` from the root after changing the hosted interface. Then run `node welcome/check.cjs`. The Pages build reads the Offline file and leaves both standalone releases untouched. For layout tests run `node welcome/visual.cjs` with PW pointing to an existing Playwright Core installation and Edge, or use the GitHub workflow with ChromeDriver.

## Editing the guide

Edit guide/topics.txt, then run `node guide/build.cjs` before rebuilding each edition and the hosted dashboard. Rows contain the topic, route, steps and example separated by vertical bars. Routes starting with “Online →” stay out of Offline.

## Motion regression checks

Run each edition on its own for timing. Running two browser suites together is useful for finding failures under load, but their timings compete for the same CPU and graphics device.

- Run `node Offline/tests/performance.cjs` and then `node Online/tests/performance.cjs`. Set PROFILE=1 for function timings and browser long-frame events. The test uses a disposable ledger and reports 16 date changes followed by three scroll cycles. One and two callback delays include scheduling time. Only the scroll series measures consecutive animation frame intervals.
- Run `node Offline/tests/touch.cjs` and `node Online/tests/touch.cjs` for touch emulation at 360 and 390 CSS pixels. The smaller layout reports two logical processors to exercise the constrained-device path. This changes a browser hint only. It does not throttle the CPU or run a phone OS.
- Keep the first scroll in the measurements. Record median, p95, maximum and count over 50 ms. Repeat with the same viewport and power mode. Check the hero, orb and selected date after returning to the original day.

### Physical device checklist

Use a disposable browser profile and fictional entries on Android Chrome and iPhone Safari. Record the phone model, OS, browser version, screen refresh rate, edition and power-saving mode. Start in Adaptive with system reduced motion off.

1. Open Home and immediately scroll to Daily Cash Flow and back three times. Compare the first pass with the later passes. In Tools → Display record recent animation intervals and the 95th percentile. The separate performance test measures the current screen.
2. Inspect a bar by touch, then move the dashboard date back and forward. Verify the selected day, totals and liquid fill. Rotate the device and check that the six period buttons stay in one row.
3. Switch through Graphite, Aurora and Crystal in both light and dark mode. Check highlights, glass edges, chart labels and readable amounts. Turn on system reduced motion and confirm it overrides effects.
4. Background and resume the app. Check the ledger against the original fictional entries. Report only timing data and device details. Never attach personal statements or populated portable files to public issues.
