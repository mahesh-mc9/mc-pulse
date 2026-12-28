# Third-party notices

## What travels with the HTML

The statement readers are bundled so a downloaded dashboard can read supported documents locally. When sharing a modified build, include these notices and the license texts. If you update a reader, check its version here and rebuild the standalone file.

MC Pulse's MIT license covers its original work. Both editions bundle the following JavaScript libraries under the Apache License, Version 2.0. Each source project includes the license in vendor/LICENSE.txt. Both standalone HTML files include the complete license and these notices under Transactions → Advanced tools → Licenses & privacy.

## PDF.js 4.10.38

Copyright 2024 Mozilla Foundation

The local PDF reader uses vendor/pdf.mjs and vendor/worker.mjs. See the [PDF.js source and license](https://github.com/mozilla/pdf.js/blob/v4.10.38/LICENSE).

## SheetJS Community Edition 0.20.3

The local workbook reader and writer use vendor/xlsx.js. The bundled file retains its xlsx.js (C) 2013-present SheetJS header. See the [SheetJS license and attribution](https://docs.sheetjs.com/docs/miscellany/license/).

```text
SheetJS Community Edition -- https://sheetjs.com/
Copyright (C) 2012-present   SheetJS LLC
Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```

## Packaging

The HTML builder embeds the three local JavaScript files byte for byte using Base64. The release build does not edit their source. Keep the original headers and notices, the applicable Apache license and any required change notices when redistributing these libraries.

[Apache License, Version 2.0](https://www.apache.org/licenses/LICENSE-2.0)
