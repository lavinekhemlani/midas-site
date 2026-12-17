# Midas website

Static site published with GitHub Pages from `main` at https://midascfo.com (domain set in `CNAME`).

## Editing copy

All wording lives in `content/*.json`. Wrap words in `*asterisks*` to make them gold italic; keys starting with `_` are notes.

| Page | Copy | Template | Builder |
| --- | --- | --- | --- |
| Homepage | `content/home.json` | `index.template.html` | `build/render.mjs` |
| Solutions (`/solutions/`) | `content/solutions.json` | `solutions.template.html` | `build/solutions.mjs` |
| Homepage industry switcher and Retail (`/industries/retail/`) | `content/industries.json` | `industries.template.html` | `build/industries.mjs` |
| Teammates (`/teammates/`) | `content/teammates.json` | `teammates.template.html` | `build/teammates.mjs` |
| Integrations (`/integrations/`) | `content/integrations.json` | `integrations.template.html` | `build/integrations.mjs` |
| Case studies (`/case-studies/`) | `content/cases.json` | `cases.template.html` | `build/cases.mjs` |
| Product (`/product/`) | `content/product.json` | `product.template.html` | `build/product.mjs` |
| Platform (`/platform/`) | `content/platform.json` | `platform.template.html` | `build/platform.mjs` |
| Security (`/security/`) | `content/security.json` | `security.template.html` | `build/security.mjs` |

The top nav and Solutions menu are shared: `build/partials/nav.html`.

## Rebuilding

```
node build/render.mjs && node build/solutions.mjs && node build/industries.mjs && node build/teammates.mjs && node build/integrations.mjs && node build/cases.mjs && node build/security.mjs && node build/platform.mjs && node build/product.mjs
```

Then commit the generated HTML. A missing or misspelt key stops the build and names it.
Add `?static` to any URL to see every animation in its final state.

## Pages kept from the earlier site

`customers/` (with the Stallion story), `resources/`, `tech/` (Privacy and Terms) and the private pitch pages are pre-built HTML kept as they were. `templates/` and `content/pages.json` were their source; the current `build/render.mjs` no longer rebuilds them.
