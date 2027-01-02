# Observer Native — locked reference
Reference: Quiet Essentials v0.3.5, preview CSS v0355, commit f6bfa9404c377ffa88307be38239a9360d9c27d4.
Archive: archive/observer-independent. Visual parity is a release gate, not yet verified.

## Architecture
Bear Blog owns canonical routes, SEO, document markup, content, publishing, native navigation and fallback. GitHub Pages serves static CSS, JS and public JSON only. No second article reader/router, HTML shell, API, database, server or dependency framework. Native enhancement progressively activates only after relevant markup and configuration validate. Never hide native content before an alternative is ready; prefer styling native content, not copying its HTML. Keep private routes/native password flows untouched; no secrets in public assets. Initially allowlist the sandbox's three verified paths only. No production change without approval.

## Visual lock
- Mobile-first 520px maximum outer width, 20px horizontal gutters; compact whitespace, soft editorial rather than Instagram or a floating dock.
- Dark: background #151515, foreground #deddd7, muted #a6a49d, card #1c1c1b, border #30302d, accent #cbb16b. Light: #f8f7f2 / #34473e / #657268 / #fcfbf7 / #e5e2d9 / #806016. Theme toggle top right, persist locally if available.
- Arial/system sans, 16px identity header, avatar 56px circular links to /about/, 14px profile gap. No extra name or More button. Bio 13px / 1.5: Nonton film, ngulik teknologi, bikin ini itu, mikirin hal-hal random. Cuma bapack-bapack biasa yang belom berhenti penasaran dengan teknologi terbaru.
- Tabs in order Blog, Pages, Guestbook, Now, search icon aligned right. Underline active state, 12px labels, 44px touch targets. No calendar/sorting/dock/achievements/random article/Under the Hood.
- Blog: four latest auto-generated from public native list/feed, compact full-width cards (14px titles, 10px meta, 8px padding, 10px radius, 4px gap). All posts link to /blog/; native tags stay native.
- Pages: modular registry, initially Watchlist only. Compact platform groups; fetch published public CSV only when opened. Native link fallback. Guestbook tab leads to /guestbook/ via compact Isi Guestbox entry; no extra script embedded.
- Now: card with Status label, public JSON timestamp and one status. Baseline: Lagi ngutak-ngutik frontend Bear Blog. 2 Jan 2027 12:28 WIB. Reuse data/now.json in later phase; no duplicate source.
- Smart Search: compact popup with blurred backdrop, instant minimal results, full-text public article coverage limited by the index/feed, pages title-only in baseline. Keyboard-visible viewport handling, native links and no global focus loss. Deep page-body indexing is a future feasibility item, not claimed as parity.
- Footer: slim 28px fixed on homepage (safe area included), Home icon then About left; Powered by Bear right, upright mark and centered vertically; reserve content bottom padding. Reader footer normal-flow as in baseline.
- Reader: native URL, original HTML including paragraphs, headings, lists, links, images, blockquote and tables untouched. Georgia title 24px/1.3, article text 16px/1.4, 12px paragraph gaps, native horizontal gutters. Sticky reader header, compact home outline (28px visible, 44px hit area), progress 2px directly under header, Aa and Share compact controls. End: exactly three controls Home icon / Isi Guestbox / Share; no redundant explanatory text or arrow navigation; Copy success feedback two seconds and selectable URL fallback. Keep text readable and uncut.

## Operational acceptance
1. Native Connection Test: CSS presence, JS execution, public config JSON CORS/schema, scope gate and failure fallback on sandbox home, /blog/, one public post.
2. Native home and reader parity: mobile 320/390px and desktop, dark/light, keyboard search, content fidelity and direct navigation.
3. Feature parity: tabs, native list/tag/filter, watchlist/Now lazy fetch, search coverage, share, progress and fallback with assets blocked.
4. Check canonical/meta and rendered article remain original, no private indexing; measure extra transfer and network calls. No global libraries; warn owner if feature increases cost or complexity.
5. Production rollout only after owner UAT, pinned versioned asset paths, backup Bear settings and documented removal rollback. Keep /preview/ and archive untouched until visual parity and separate cleanup approval.

Connection test v0.1 passed 9/9 by owner confirmation. Native v0.2.0 implements the visual migration on the three sandbox routes; browser visual parity is still a release gate. See native/README.md for intentional sandbox-only link and data limitations.
