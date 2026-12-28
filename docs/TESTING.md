# MC Pulse test report

[Quick start](../README.md) · [Build instructions](DEVELOPMENT.md) · [Open work](ROADMAP.md)

## What the numbers mean

A smooth scroll after startup can hide a pause on first use. We measure these separately. A frame interval is the time between animation callbacks. It does not measure the entire journey from a finger touching the screen to pixels appearing.

### Immediate scroll

The test uses Microsoft Edge 159.0.4402.78 on Windows, touch emulation, an 800 CSS pixel high viewport and a pixel ratio of 2. Each trial seeds 3,068 fictional transactions in a fresh profile, reloads and starts scrolling when the app reports ready. The first trial at 360 runs first in a new browser process. These numbers include startup variability.

| Edition | Width | Maximum callback gap by trial (ms) | Intervals above 50 ms |
| --- | ---: | ---: | ---: |
| Offline | 360 | 180 / 21 / 29 | 1 |
| Offline | 390 | 27 / 30 / 19 | 0 |
| Online | 360 | 223 / 19 / 38 | 3 |
| Online | 390 | 33 / 65 / 37 | 1 |

These are the 12 traced trials on the v1.2.0 application before the policy text refresh. An initial uninstrumented run also recorded first-trial peaks of 244 ms Offline and 228 ms Online. All traced trials kept the correct record count and fit the viewport. The long-frame reports did not identify a responsible script. Browser startup, rendering and application work still need to be isolated. Width and trial order are confounded.

### Settled scrolling

The v1.2.0 release benchmark waited 1.2 seconds, exercised date changes and measured scrolling at 1300 × 850 with the same record count. The dashboard hero and liquid orb remained mounted.

| Edition | Median | 95th percentile | Peak | Above 50 ms |
| --- | ---: | ---: | ---: | ---: |
| Offline | 16.7 ms | 16.9 ms | 33.4 ms | 0 of 431 |
| Online | 16.7 ms | 16.9 ms | 49.6 ms | 0 of 429 |

### Regression run after the policy text refresh

Both full release suites passed, including the upgrade from v1.1.3. They ran concurrently on one machine. Offline recorded a 16.9 ms 95th percentile and one 66.3 ms interval in 426 settled-scroll samples. Online recorded a 16.8 ms 95th percentile and one 83.3 ms interval in 424 samples. Each 390-pixel touch test also recorded one interval above 50 ms. These results show occasional stalls even after startup. Parallel execution can affect timings.

The 95th percentile describes the interval at or below which 95% of samples fell. Desktop and emulated phone tests use different workloads and viewports. They cannot establish physical iPhone or Android performance.

## Reproduce the checks

Run from the repository root with Node.js. Browser tests use existing Microsoft Edge and Playwright Core. If Playwright Core is outside the normal module path, set the PW environment variable to its existing module path.

```sh
node docs/check.cjs
node welcome/check.cjs
node welcome/visual.cjs
node Offline/tests/release.cjs
node Online/tests/release.cjs
node Offline/tests/startup.cjs
node Online/tests/startup.cjs
```

Run one performance diagnostic at a time. Capture the browser version and all trials, including the first. **ready** is elapsed time since navigation when recording starts. **firstTwo** sums the first two animation intervals. **max** is the worst individual interval. **over50** counts intervals longer than 50 ms. Each trace lists the start, duration, delay before rendering and available script timings in milliseconds. The diagnostic reports timing spikes even when its functional assertions pass.

## Coverage and boundaries

- The release suites check generated HTML, empty embedded vaults, shared source parity, financial calculations, imports, backup recovery, appearance controls, mobile layouts and keyboard commands. See [Offline checks](../Offline/VALIDATION.md) and [Online checks](../Online/VALIDATION.md).
- The upgrade test uses an earlier build from Git history when available. It compares stored records excluding preferences after layout changes and read-only statement checks. A source ZIP without history exercises a same-version reload.
- Online service tests use simulated responses. No real bank statements, user accounts or paid model calls are required.
- GitHub Actions runs a smaller build, documentation, unit and visual check. A green workflow alone does not certify startup speed, real-device behavior or accessibility.
- The documentation checker validates local Markdown destinations and heading links, policy parity and feature index freshness. It does not contact external sites.
