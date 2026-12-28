# Contributing to MC Pulse

## Your first contribution

Start with a small task. For example, clarify a confusing label in a guide, then follow the revised instructions in a blank profile. Include the original wording, your change and the result. For a code change, reproduce the bug first and keep the test that catches it.

Small, focused changes are welcome. Describe the problem, how to reproduce it with fictional records and what the user should see instead. Use the [security policy](SECURITY.md) for sensitive findings.

## Choose the right project

- Each edition builds independently. Work in Offline or Online from the repository root. If you downloaded one edition, start in its project folder.
- Apply shared changes to both editions. Keep AI, quote lookups and WebDAV exclusive to Online.
- Edit source in src, ui and styles. Update project.json when adding modules. Rebuild the standalone HTML after editing source or legal notices.
- Keep the six policy files identical at the repository root and in each project. Preserve dependency notices.

## Check your changes

Run these commands from each affected project folder using Node.js.

```sh
node build.cjs
node build.cjs --check
node tests/run.cjs
node tests/release.cjs
```

The combined suite uses Microsoft Edge and Playwright Core. Set the PW environment variable to an existing Playwright Core directory if needed. The tests use temporary profiles and synthetic fixtures. A person opening the finished HTML does not need developer tools.

Add a regression test for a bug fix. For changes to financial calculations, include a worked example with expected totals. Check narrow and desktop layouts, keyboard access, both brightness modes and reduced motion when changing the interface.

## Open a pull request

Describe the changes, editions affected, tests run and any remaining risks. Use only synthetic examples. Exclude personal exports, statements, tokens, passphrases and private screenshots. Confirm both release files contain an empty embedded vault.

Submit only work you have permission to contribute. Original contributions are offered under the project's [MIT License](LICENSE). Identify third-party code and include its license and attribution.
