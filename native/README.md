# Observer Native v0.2.0 — Visual Migration (sandbox)
Baseline: Quiet Essentials v0.3.5 / f6bfa94. User-confirmed connection diagnostic 9/9 PASS on sandbox home, archive and public sample article. Existing links remain:
```html
<link rel="stylesheet" href="https://okkyachmad.github.io/bearblog-frontend/native/dev/observer.css?v=native-connect-01">
<script defer src="https://okkyachmad.github.io/bearblog-frontend/native/dev/observer.js?v=native-connect-01"></script>
```
No new Bear Blog settings required. The query was retained as a stable development URL; normal browser/CDN cache may delay updates. Refresh after Pages deployment. Reader enhancement is only enabled on the three known sandbox routes; all other routes and production are intentionally untouched. Release handshake (CSS marker + config release) leaves the native layout intact if assets fail or versions mismatch. Set enabled=false in native/dev/config.json for the kill switch (subject to cache), or remove the two references for immediate rollback. Restore previous three asset blobs from commit 0fbb843e977da0d630b93d251dce0d8f62167f9f to restore the connection diagnostic.

## Scope and UAT
- Native homepage content stays in the DOM, even if not blank. Cards use the sandbox's public /blog/ HTML; links open native URLs. No production content snapshot.
- Native archive is styled in place; tags and navigation remain. Native reader paragraphs and formatting are not reconstructed. The single date paragraph may be repositioned; original nodes are preserved.
- About, Guestbook and Watchlist original fallbacks link to their existing public production destinations (not verified on the empty sandbox); no production settings or contents modified.
- Search gets same-origin public Atom on demand, plus public archive titles and fixed page titles. Full-text only within the feed. No individual page crawling.
- Watchlist published CSV and Now JSON load only on demand. Avatar reused from preview. Public Preview files and Now source unchanged.
- Run node --test native/connection.test.cjs native/visual.test.cjs. Tests are logic/fallback simulations; visual parity, actual endpoint fetches, mobile keyboard and screen reader behavior still require browser UAT.
- Performance: no framework; ~32 KB uncompressed CSS/JS/config, ~11 KB gzip CSS/JS. Data payload sizes vary; timeout and size limits applied. Native fallback remains if fetch unavailable.

Do not apply these development assets to production. Separate approval required after UAT.
