/* Midas site renderer: fills the page templates with copy from content/home.json + content/pages.json.
   No dependencies. Runs in Node (Netlify build: `node build/render.mjs`) and in a browser (build/build.ps1 uses headless Chrome).

   Template syntax
     {{path.to.value}}         text, HTML-escaped; *words* become <span class="gold">words</span>;
                               a value starting with "TODO" is shown as a yellow placeholder
     {{attr path}}             for attributes: escaped, asterisks removed
     {{json path}}             JSON, escaped for use inside an attribute
     {{jsonld path}}           a JSON string for use inside <script type="application/ld+json">
     {{> name}}                include templates/partials/name.html (shared nav, footer, head, icons)
     {{#each list}}…{{/each}}  repeat; inside, fields of the item resolve first, plus @index (0-based) and @n (1-based)
     {{#if path}}…{{/if}}      render when truthy (an empty list or a missing key counts as false)
   A missing value stops the build with an error naming it, so a typo in the content files can never ship a blank. */

/* [template, output] for every generated page */
export const PAGES = [
  ['index.template.html', 'index.html'],
  ['templates/product.html', 'product/index.html'],
  ['templates/customers.html', 'customers/index.html'],
  ['templates/resources.html', 'resources/index.html'],
  ['templates/security.html', 'security/index.html']
];
export const PARTIALS = ['headcommon', 'icons', 'nav', 'footer', 'scripts'];
export const CONTENT = ['content/home.json', 'content/pages.json'];

export function mergeContent(...parts) {
  const out = {};
  for (const p of parts) for (const k of Object.keys(p)) {
    if (k in out && !k.startsWith('_')) throw new Error('Content key "' + k + '" is defined in more than one content file');
    out[k] = p[k];
  }
  return out;
}

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = s => String(s).replace(/[&<>"']/g, c => ESC[c]);
const gold = s => /^TODO\b/.test(String(s)) ? '<span class="todo">' + esc(s) + '</span>' : esc(s).replace(/\*([^*]+)\*/g, '<span class="gold">$1</span>');
const plain = s => String(s).replace(/\*/g, '');

function get(path, stack) {
  const [head, ...rest] = path.split('.');
  for (const frame of stack) {
    if (frame && typeof frame === 'object' && Object.prototype.hasOwnProperty.call(frame, head)) {
      let v = frame[head];
      for (const k of rest) {
        if (v == null || !Object.prototype.hasOwnProperty.call(Object(v), k)) throw new Error('Missing copy: ' + path);
        v = v[k];
      }
      return v;
    }
  }
  throw new Error('Missing copy: ' + path);
}

function run(tpl, stack, partials) {
  let out = '', i = 0;
  for (;;) {
    const open = tpl.indexOf('{{', i);
    if (open < 0) return out + tpl.slice(i);
    out += tpl.slice(i, open);
    const close = tpl.indexOf('}}', open);
    if (close < 0) throw new Error('Unclosed {{ near: ' + tpl.slice(open, open + 40));
    const tag = tpl.slice(open + 2, close).trim();
    i = close + 2;

    if (tag[0] === '>') {
      const name = tag.slice(1).trim();
      if (!partials || !(name in partials)) throw new Error('Unknown partial {{> ' + name + '}}');
      out += run(partials[name], stack, partials);
      continue;
    }

    if (tag[0] === '#') {
      const [kw, arg] = tag.slice(1).split(/\s+/);
      let depth = 1, j = i, bodyEnd = -1;
      while (depth) {
        const o = tpl.indexOf('{{', j);
        if (o < 0) throw new Error('No {{/' + kw + '}} for {{#' + kw + ' ' + arg + '}}');
        const c = tpl.indexOf('}}', o), t = tpl.slice(o + 2, c).trim();
        if (t[0] === '#') depth++;
        else if (t[0] === '/' && --depth === 0) { bodyEnd = o; i = c + 2; }
        j = c + 2;
      }
      const body = tpl.slice(close + 2, bodyEnd);
      let v;
      if (kw === 'if') { try { v = get(arg, stack); } catch (e) { v = undefined; } } /* a missing key just means "no" */
      else v = get(arg, stack);
      if (kw === 'each') {
        if (!Array.isArray(v)) throw new Error(arg + ' must be a list');
        v.forEach((item, k) => {
          const frame = Object.assign({}, typeof item === 'object' ? item : {}, { this: item, '@index': k, '@n': k + 1 });
          out += run(body, [frame, ...stack], partials);
        });
      } else if (kw === 'if') {
        if (Array.isArray(v) ? v.length : v) out += run(body, stack, partials);
      } else throw new Error('Unknown block {{#' + kw + '}}');
      continue;
    }

    const sp = tag.indexOf(' ');
    const fn = sp < 0 ? 'text' : tag.slice(0, sp), arg = sp < 0 ? tag : tag.slice(sp + 1).trim();
    const v = get(arg, stack);
    if (fn === 'text') out += gold(v);
    else if (fn === 'attr') out += esc(plain(v));
    else if (fn === 'json') out += esc(JSON.stringify(v));
    else if (fn === 'jsonld') out += JSON.stringify(plain(v)).replace(/</g, '\\u003c');
    else throw new Error('Unknown helper ' + fn);
  }
}

export function render(template, content, partials) {
  return run(template, [content], partials || {});
}

/* Render every page. read(path) returns a file's text (sync or async). Returns { outputPath: html }. */
export async function renderAll(read) {
  const content = mergeContent(...(await Promise.all(CONTENT.map(async p => {
    try { return JSON.parse(await read(p)); } catch (e) { throw new Error(p + ' is not valid JSON: ' + e.message); }
  }))));
  const partials = {};
  for (const n of PARTIALS) partials[n] = await read('templates/partials/' + n + '.html');
  const out = {};
  for (const [src, dst] of PAGES) {
    try { out[dst] = render(await read(src), content, partials); }
    catch (e) { throw new Error(src + ': ' + e.message); }
  }
  return out;
}

/* Node entry point */
if (typeof process !== 'undefined' && process.versions && process.versions.node) {
  const { readFileSync, writeFileSync, mkdirSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const { dirname } = await import('node:path');
  const root = fileURLToPath(new URL('..', import.meta.url));
  if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const out = await renderAll(p => readFileSync(root + p, 'utf8'));
    for (const [dst, html] of Object.entries(out)) {
      mkdirSync(dirname(root + dst), { recursive: true });
      writeFileSync(root + dst, html);
      console.log(dst + ' written (' + html.length + ' bytes)');
    }
  }
}
