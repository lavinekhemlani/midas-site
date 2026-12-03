# Midas — midascfo.com

Static site on Netlify. Every push to `main` auto-deploys.

## Editing the homepage copy

All homepage wording lives in **`content/home.json`**. Edit the text there; nothing else needs to change.

- Wrap words in `*asterisks*` to make them gold italic, e.g. `"Fibr fixes *all three.*"`.
- Keys that start with `_` are notes and never appear on the page.
- Customer logos: add entries to `logos.items`. The logo row stays hidden while that list is empty.

Then rebuild `index.html`:

- **On Netlify:** automatic. The build runs `node build/render.mjs` on every deploy.
- **With Node:** `node build/render.mjs`
- **On Windows without Node:** `powershell -ExecutionPolicy Bypass -File build\build.ps1` (uses Chrome or Edge).

If a key is missing or misspelled, the build stops and names it, so a broken page never ships.

## Files

| File | What it is |
| --- | --- |
| `content/home.json` | Homepage copy |
| `index.template.html` | Homepage layout, styles and animations |
| `index.html` | Generated. Don't edit by hand |
| `build/render.mjs` | The renderer (Node and browser) |
| `build/serve.ps1` | Local dev server: `powershell -ExecutionPolicy Bypass -File build\serve.ps1`, then open http://localhost:8080/ |
| `build/og.html` | Source of the link-preview image `assets/og-reinvent.png` |
| `assets/` | Shared CSS/JS for the homepage and sub-pages |

Add `?static` to any URL to see every animation in its final state (useful for screenshots).
