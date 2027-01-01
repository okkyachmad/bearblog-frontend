# bearblog-frontend
Personal frontend enhancement layer for okkyachmad.com

## Experiment 001 — Now Widget (v0.1.0)

Sandbox only. The Quiet Observer v1.4 uses Signature Forest (#183F35), Warm Paper text (#F8F7F2) and Harvest Gold (#D7AC35), plus Black Gold (#111111). No Bear API, dependencies, tracking or production changes.

- `index.html`, `sandbox.css`, `sandbox.js`: mock blog and preview controls; never install on production.
- `observer.css`, `observer.js`: scoped Now module, explicitly restricted to sandbox host/path.
- `data/now.json`: public sample data. Edit updated (YYYY-MM-DD) and items (1–8 strings, max 240 chars each).
- `AGENTS.md`: project rules.

### Local preview
Run `python3 -m http.server 8000` at repository root then open http://localhost:8000/. Use HTTP, not file:// (JSON fetch restriction). Toggle Observer Layer/Bear default and theme. Disable JavaScript or block data/now.json to check fallback.

### GitHub Pages
Repository Settings → Pages → Deploy from a branch → main / (root) → Save. No custom domain. Expected preview: https://okkyachmad.github.io/bearblog-frontend/. Allow time for deployment. The sandbox is public and requests no indexing.

### Release boundary
The widget uses text-only DOM construction, no credentials, a 5-second request timeout, and hides itself on failure. Native content remains untouched. It is not ready for Bear Blog installation: production mount, cross-origin fetch/CORS, native theme and rollback must be tested after explicit authorization. Do not upload private content or credentials. If Pages needs to be rolled back, revert the sandbox commit; Bear Blog has no integration yet.

Run automated logic tests from repository root: `node --test tests/now.test.cjs` (Node 22+). Browser rendering is a separate check.
