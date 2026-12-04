/* Builds /solutions/index.html and one page per role and industry from content/solutions.json.
   Run: node build/solutions.mjs  (Netlify runs it after build/render.mjs). No dependencies. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from './render.mjs';
import { prodNav } from './shared.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = f => readFileSync(root + f, 'utf8');
const home = JSON.parse(read('content/home.json'));
const cs = JSON.parse(read('content/cases.json'));
const sol = JSON.parse(read('content/solutions.json'));
const tpl = read('solutions.template.html').replace('<!--NAV-->', read('build/partials/nav.html'));

/* the menu marks the page you are on */
const withCurrent = slug => ({ ...sol, roles: sol.roles.map(r => ({ ...r, current: r.slug === slug })), industries: sol.industries.map(r => ({ ...r, current: r.slug === slug })) });
const base = { nav: home.nav, footer: home.footer, prod: prodNav(), cs };

mkdirSync(root + 'solutions', { recursive: true });
writeFileSync(root + 'solutions/index.html', render(tpl, { ...base, base: '../', sol: withCurrent(null), isIndex: true, p: false }));
let n = 1;
for (const p of [...sol.roles, ...sol.industries]) {
  mkdirSync(root + 'solutions/' + p.slug, { recursive: true });
  const html = render(tpl, { ...base, base: '../../', sol: withCurrent(p.slug), isIndex: false, p,
    otherRoles: sol.roles.filter(r => r.slug !== p.slug), otherIndustries: sol.industries.filter(r => r.slug !== p.slug) });
  writeFileSync(root + 'solutions/' + p.slug + '/index.html', html); n++;
}
console.log(n + ' solutions pages written');
