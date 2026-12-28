# From local files to a public release

## Updating an existing release series

1. Start from a clean checkout. Review the [change history](../CHANGELOG.md) and choose a new unused version for any changed download.
2. Follow the [build order](DEVELOPMENT.md) and [test plan](TESTING.md). Review the staged file list. Exclude exports, private fixtures and browser profiles.
3. Push the reviewed commit and wait for the repository checks. Draft a release from that commit with both empty HTML builds, the project ZIP and SHA256SUMS.
4. Compare every uploaded file with its local checksum. Publish, then check both README download buttons and the hosted dashboard from a signed-out browser. Preserve old tags and assets.
5. If verification fails, stop promotion, explain the affected version and point users to the last verified release while preparing a fix.

[MC Pulse](../README.md) · [Release checks](RELEASE.md)

## The simplest first release

Publish the two clean downloads and their source on GitHub. Users can run either HTML locally. This route needs no app store, developer subscription, bank integration, API key or MC Pulse server. A public repository can use [GitHub Free](https://docs.github.com/en/get-started/learning-about-github/githubs-plans).

**Keep the repository separate from your records.** Create an empty staging folder, extract the reviewed release ZIP into it and review the files there. The working directory may also contain legacy builds, exports, development screenshots or personal backups. Never publish an HTML created through **Portable HTML**. A portable copy embeds private data, even when encrypted.

## Publish under MIT

The [MIT License](../LICENSE) for the original MC Pulse project is included in this package. Personal and commercial reuse is permitted. Preserve the copyright and permission notices. Keep the [third-party notices](../THIRD_PARTY_NOTICES.md), the original library headers and both copies of vendor/LICENSE.txt.

1. Extract the ZIP into a clean folder. Use its contents as the repository root so GitHub can find README.md, LICENSE and SECURITY.md. The license is already present. Leave GitHub’s license template unselected.
2. Review the staged files. Check the name and year in LICENSE and confirm that you have rights to all contributed materials. Keep all six policy documents in sync with their copies in Offline and Online.
3. Run the [release checks](RELEASE.md) for each edition before tagging a release. The builder embeds the legal notices into each HTML. Attach only the two standard builds to the release.
4. Enable private vulnerability reporting on the public repository or list a private contact in [SECURITY.md](../SECURITY.md). See [GitHub’s private reporting guide](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/report-privately). Use synthetic examples for issue reports.
5. Review the [privacy notice](../PRIVACY.md) and [financial disclaimer](../DISCLAIMER.md) before offering any hosted or modified version. Update the documents if the service handles data differently.

## Mobile without an app store

The existing downloads are browser files. A hosted HTTPS edition could offer an independent home-screen experience on [iPhone](https://support.apple.com/guide/iphone/turn-a-website-into-an-app-iphea86e5236/ios) and [Android](https://support.google.com/chrome/answer/9658361). That would need separate offline-cache, update, storage and recovery tests. A website has a different storage location from the downloaded file. Transfer records with a verified backup. Never host a personal portable HTML.

Native store distribution is optional. The published standard enrollment fees are [US$99 per year for Apple](https://developer.apple.com/help/account/membership/program-enrollment/) and [US$25 once for Google Play](https://support.google.com/googleplay/android-developer/answer/6112435). Local taxes and eligibility can vary. Neither enrollment is required to distribute the current HTML files.

## Optional integrations for Online

### ChatGPT

Start with a **read-only, user-selected summary**. For example, export only category totals for a chosen month, without individual purchases, identifiers, names or notes. The user can share that summary deliberately. A downloaded HTML's IndexedDB is local to its browser. An external service cannot automatically read it.

For an integrated experience, [OpenAI's Apps SDK guide](https://help.openai.com/en/articles/12515353-building-with-the-apps-sdk) and [plugin submission guide](https://developers.openai.com/plugins/deploy/submission) describe the development and review process.

1. Define read-only tools such as a monthly category comparison. Start with synthetic summaries. Keep bank credentials, identifiers, complete backups and individual account histories out of the tools.
2. For a public remote integration, deploy an authenticated MCP server at a stable HTTPS URL. Request minimal permissions. Keep individual users' records isolated. Support revocation, retention limits and deletion. Show users exactly which summary leaves their device and where it goes.
3. Test the connector in an eligible workspace. Prepare the plugin package, a verified developer identity, domain verification, privacy and support pages, test access and review examples. Submit through the developer portal. Approval is separate from a GitHub release.
4. A local-only MCP listing has [separate eligibility requirements](https://developers.openai.com/plugins/deploy/desktop-only). Avoid assuming every developer can publicly distribute one.

**Cost.** There is no plugin-submission price quoted in the linked submission procedure. Budget for any hosting, domain, authentication service and maintenance you choose. Calling a model API from your own server is optional and [billed by usage](https://openai.com/api/pricing/). ChatGPT workspace access and model API billing are separate. A reliable monthly estimate needs a hosting choice, number of users, request size and model.

### Google Sheets

The lowest-effort option is already available. Generate the accountant workbook and open it locally. Uploading it to Sheets shares its contents with Google. For less exposure, copy just the Summary or Categories sheet into a separate file before uploading.

For a Google Workspace add-on, prototype against a single user-selected spreadsheet with Apps Script. Use the minimum OAuth scopes, prepare a Cloud project, configure consent, test privately, then prepare the Marketplace listing and required review. Public apps may need OAuth verification or further assessment depending on permissions. See the [Marketplace publication guide](https://developers.google.com/workspace/marketplace/how-to-publish) and [OAuth configuration](https://developers.google.com/workspace/marketplace/configure-oauth-consent-screen).

**Cost.** Google documents [Sheets API usage at no additional charge within its limits](https://developers.google.com/workspace/sheets/api/limits). [Apps Script quotas](https://developers.google.com/apps-script/guides/services/quotas) also apply. Backend hosting, paid cloud resources or additional assessments are separate. A Google Sheets add-on does not require a Play Store account. A Gemini integration would be a separate product decision.

No repository was published, external accounts connected, app-store membership purchased or connector submitted by this release.
