# Native Connection Test (native-connect-01)
Only install on https://okkyachmadlainnya.bearblog.dev/ — never production.
Keep existing Bear theme/content. Add the following to the sandbox's custom HTML head (if supported):
```html
<link rel="stylesheet" href="https://okkyachmad.github.io/bearblog-frontend/native/dev/observer.css?v=native-connect-01">
<script defer src="https://okkyachmad.github.io/bearblog-frontend/native/dev/observer.js?v=native-connect-01"></script>
```
If settings split CSS and HTML, put the CSS `@import url("https://okkyachmad.github.io/bearblog-frontend/native/dev/observer.css?v=native-connect-01");` at the very top of existing sandbox CSS and the script into the permitted custom HTML area. Do not paste HTML in the CSS field. If HTML scripts are unsupported, stop and inspect settings.
Test /, /blog/, /fediverse-ternyata-keren/. Expect a diagnostic beneath main: CSS PASS · JS PASS · JSON PASS. Native content and links must remain intact. No diagnostic on non-allowlisted paths. For rollback remove only the two inserted references and refresh. If a cache issue occurs, bump both version query strings consistently; code/version marker must remain aligned with JSON.
The test does not implement the final design. Public Preview remains unchanged.
