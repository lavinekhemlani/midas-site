/* Midas homepage renderer: fills index.template.html with copy from content/home.json and writes index.html.
   No dependencies. Runs in Node (Netlify build: `node build/render.mjs`).

   Template syntax
     {{path.to.value}}         text, HTML-escaped; *words* become <span class="gold">words</span>
     {{attr path}}             for attributes: escaped, asterisks removed
     {{json path}}             JSON, escaped for use inside an attribute
     {{jsonld path}}           a JSON string for use inside <script type="application/ld+json">
     {{#each list}}…{{/each}}  repeat; inside, fields of the item resolve first, plus @index (0-based) and @n (1-based)
     {{#if path}}…{{/if}}      render when truthy (an empty list counts as false)
   A missing value stops the build with an error naming it, so a typo in content/home.json can never ship a blank. */

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = s => String(s).replace(/[&<>"']/g, c => ESC[c]);
const gold = s => esc(s).replace(/\*([^*]+)\*/g, '<span class="gold">$1</span>');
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

function run(tpl, stack) {
  let out = '', i = 0;
  for (;;) {
    const open = tpl.indexOf('{{', i);
    if (open < 0) return out + tpl.slice(i);
    out += tpl.slice(i, open);
    const close = tpl.indexOf('}}', open);
    if (close < 0) throw new Error('Unclosed {{ near: ' + tpl.slice(open, open + 40));
    const tag = tpl.slice(open + 2, close).trim();
    i = close + 2;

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
          out += run(body, [frame, ...stack]);
        });
      } else if (kw === 'if') {
        if (Array.isArray(v) ? v.length : v) out += run(body, stack);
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

export function render(template, content) {
  return run(template, [content]);
}

/* Node entry point */
if (typeof process !== 'undefined' && process.versions && process.versions.node) {
  const { readFileSync, writeFileSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const root = fileURLToPath(new URL('..', import.meta.url));
  if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    /* the top nav (with the Solutions menu) is shared with the solutions pages */
    const tpl = readFileSync(root + 'index.template.html', 'utf8').replace('<!--NAV-->', readFileSync(root + 'build/partials/nav.html', 'utf8'));
    const { prodNav } = await import('./shared.mjs');
    const content = Object.assign(JSON.parse(readFileSync(root + 'content/home.json', 'utf8')), { base: '', prod: prodNav(), sol: JSON.parse(readFileSync(root + 'content/solutions.json', 'utf8')), team: JSON.parse(readFileSync(root + 'content/teammates.json', 'utf8')), cs: JSON.parse(readFileSync(root + 'content/cases.json', 'utf8')), ind: JSON.parse(readFileSync(root + 'content/industries.json', 'utf8')), ig: (i => ({ ...i, items: i.items.map(x => ({ ...x, nologo: !x.logo })) }))(JSON.parse(readFileSync(root + 'content/integrations.json', 'utf8'))) });
    const html = render(tpl, content);
    writeFileSync(root + 'index.html', html);
    console.log('index.html written (' + html.length + ' bytes)');
  }
}
