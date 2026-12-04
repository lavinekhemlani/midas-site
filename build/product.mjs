/* Builds /product/index.html and one page per capability from content/product.json. Run: node build/product.mjs. No dependencies. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from './render.mjs';
import { prodNav } from './shared.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = f => readFileSync(root + f, 'utf8');
const home = JSON.parse(read('content/home.json'));
const team = JSON.parse(read('content/teammates.json'));
const tpl = read('product.template.html').replace('<!--NAV-->', read('build/partials/nav.html'));
const base = { nav: home.nav, footer: home.footer, sol: JSON.parse(read('content/solutions.json')), cs: JSON.parse(read('content/cases.json')) };
const mate = id => { const m = team.mates.find(x => x.id === id); if (!m) throw new Error('Unknown Teammate: ' + id); return m; };

mkdirSync(root + 'product', { recursive: true });
writeFileSync(root + 'product/index.html', render(tpl, { ...base, base: '../', prod: prodNav(), isIndex: true, p: false }));
const all = prodNav().items;
for (const it of all) {
  const prod = prodNav(it.slug);
  mkdirSync(root + 'product/' + it.slug, { recursive: true });
  writeFileSync(root + 'product/' + it.slug + '/index.html', render(tpl, { ...base, base: '../../', prod, isIndex: false,
    p: { ...it, groupLabel: prod.groups.find(g => g.id === it.group).label, crew: it.team.map(mate) }, others: all.filter(x => x.slug !== it.slug) }));
}
console.log((all.length + 1) + ' product pages written');
