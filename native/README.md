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


## v0.2.2 — Hotfix Batch 02 (sandbox)
- Reader recognizes same-origin public native article pages using the sandbox host marker, canonical URL, og:type=article, body.post, a title and an adjacent dated paragraph. Private/reserved paths, noindex pages and password forms are excluded; unknown structures fall back. No API or crawling.
- Home icon centered; reader date 12px; font controls inline with Aa; one Share at article end; Reader footer retains only the native Bear attribution. About is enhanced homepage only.
- First paint: copy the complete contents of native/dev/head-directive.html into the sandbox Head directive, replacing only the existing Observer CSS/JS references (keep unrelated directives). CSS/JS URLs are unchanged. This optional inline bootstrap sets the saved or system palette and initial geometry before deferred JS; it never hides content. It clears on activation/failure, or after 7.5 seconds if JS is unavailable. Config remains a fail-closed enhancement gate. A disabled/unavailable config restores native appearance (may cause one transition); early palette is temporary, not a replacement for the kill switch.
- Existing links alone still support the reader fixes after CDN cache refresh; first-paint improvement requires the one-time head update. Rollback: remove the inline bootstrap and restore the previous references, or disable config; production must not be touched.
- Live cold/warm cache, slow connection and mobile visual parity require separate browser UAT after the head directive is installed.

## v0.2.3 — First Paint Optimization (sandbox only)
- Works with the already installed v0.2.2 Head Directive and unchanged CSS/JS URLs. Its temporary palette marker now also enables native list card styling, a four-row homepage preview (archive remains accessible), space for the profile/tabs, a stable footer and reader metadata geometry before activation. No full-page hide, spinner, or extra dependency. After activation, failure, or the existing 7.5-second watchdog, these temporary rules stop applying, restoring the full native list on failure.
- The optional updated head-directive starts exactly one public, credential-free config request before the deferred script. The script reuses it and validates the release, host, enable flag and schema before enhancement. The older installed directive still works, with the normal config request. Updating the directive is optional for this patch; it further reduces config wait.
- No changes to final layout, public preview, private routes, production, or content. Home navigation still uses native URLs. Search, watchlist, and guestbook remain lazy; sandbox submission remains disabled.
- Rollback: restore v0.2.2 files from 49d189a59f3e333319da63689e751ea29aaa767a or disable config. An old cached release pair can briefly fall back during CDN propagation. The native content remains available if JS fails. A cold first paint can still show a small transition; visual zero-flicker is not guaranteed.
- Tests: node --test native/connection.test.cjs native/visual.test.cjs. Full browser delay/throttling UAT should be repeated against the sandbox; the local browser binary was not available.

## v0.3.0 — Spacious Essentials (sandbox only)
- Visual scale uses a local System UI font stack, max 720px container (including gutters), 20px brand, responsive 60–72px avatar, 16–17px bio, 14–16px tabs, 18px desktop/17px phone post titles, 14px metadata and 13px footer. Homepage posts are text-first divider rows; Pages, Now, Watchlist and Guestbook retain their existing features.
- Reader: 18px default, 1.7 line height, 20px paragraph gap; responsive 27–32px article title; H2/H3/H4/H5/H6 size hierarchy. Date labels are localized from native datetime attributes; underlying HTML/date attributes remain. Reader actions retain Guestbox and Share; native sticky brand navigates home. Home footer retains About and Bear, no duplicate Home. Archive retains native navigation other than duplicate home link (hidden only after enhancement).
- Reader preference is migrated to a new versioned local-storage key. Old 16px is treated as the previous default and upgraded to 18px; other existing values are preserved within the 13–22px range. Rollback retains original key.
- First paint uses matching responsive typography and dimensions when external CSS loads, including with the existing v0.2.x directive. Optional updated head directive sets the new scale before CSS loads, prefetches the matching release config, restores stored reader size, and uses release-specific URL query strings; existing installed assets need no immediate replacement for normal operation. Cached mismatched releases deliberately fall back to native rather than partially activate. No new requests, font files, frameworks or API; head refresh is recommended if cache or first-paint shift persists.
- Rollback: restore sandbox-only changes from 4dcd869f7bdace630fa0489b495bacaa2da1a8e0, or disable config/remove Observer references; if the optional new head was installed restore the prior head too. Production and public preview untouched.
