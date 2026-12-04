# Midas — midascfo.com

Static site on Netlify. Every push to `main` auto-deploys.

## Editing copy

All copy for the generated pages lives in two files. Edit the text there; nothing else needs to change.

- **`content/home.json`** — the homepage (hero, works-with-your-stack, 70/30, the four agents, Stallion, founders video, pricing, security strip).
- **`content/pages.json`** — the shared nav and footer, and the Product, Customers, Resources and Security pages.

Rules:

- Wrap words in `*asterisks*` to make them gold italic, e.g. `"FiBr. *Your financial brain.*"`.
- A value that starts with `TODO` shows on the page as a yellow placeholder, so it can't be missed.
- Keys that start with `_` are notes and never appear on the page.
- The product is spelled **FiBr**. Agent names are always lowercase: recorder, forecaster, analyst, auditor.
- Customer logos: add entries to `logos.items` in `content/home.json`. The row stays hidden while it's empty.
- Founders video: see `founders._howto` in `content/home.json`.

Then rebuild:

- **On Netlify:** automatic. The build runs `node build/render.mjs` on every deploy.
- **With Node:** `node build/render.mjs`
- **On Windows without Node:** `powershell -ExecutionPolicy Bypass -File build\build.ps1` (uses Chrome or Edge).

If a key is missing or misspelled, the build stops and names it, so a broken page never ships.

## Files

| File | What it is |
| --- | --- |
| `content/home.json`, `content/pages.json` | All copy |
| `index.template.html` | Homepage layout, styles and animations |
| `templates/*.html` | Product, Customers, Resources and Security page layouts |
| `templates/partials/*.html` | Shared head, icons, nav, footer and scripts |
| `index.html`, `product/`, `customers/`, `resources/`, `security/` | Generated. Don't edit by hand |
| `assets/site.css`, `assets/site.js` | Shared nav, dropdowns, light/dark theme and page styles |
| `assets/logos/` | Tool logos (official SVGs from simple-icons) |
| `build/render.mjs` | The renderer (Node and browser) |
| `build/serve.ps1` | Local dev server: `powershell -ExecutionPolicy Bypass -File build\serve.ps1`, then open http://localhost:8080/ |
| `build/lint.ps1` | HTML and accessibility checks (needs the dev server running) |
| `build/og.html` | Source of the link-preview image `assets/og-reinvent.png` |

Add `?static` to any URL to see every animation in its final state, and `?theme=dark` or `?theme=light` to force a theme.
