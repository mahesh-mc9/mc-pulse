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
