/* Builds /case-studies/index.html and one page per case from content/cases.json. Run: node build/cases.mjs. No dependencies. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from './render.mjs';
import { prodNav } from './shared.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = f => readFileSync(root + f, 'utf8');
const home = JSON.parse(read('content/home.json'));
const cs = JSON.parse(read('content/cases.json'));
const team = JSON.parse(read('content/teammates.json'));
const sol = JSON.parse(read('content/solutions.json'));
const tpl = read('cases.template.html').replace('<!--NAV-->', read('build/partials/nav.html'));
const mate = id => { const m = team.mates.find(x => x.id === id); if (!m) throw new Error('Unknown Teammate: ' + id); return m; };
const base = { nav: home.nav, footer: home.footer, prod: prodNav(), sol, cs };

mkdirSync(root + 'case-studies', { recursive: true });
writeFileSync(root + 'case-studies/index.html', render(tpl, { ...base, base: '../', isIndex: true, c: false }));
for (const c of cs.cases) {
  mkdirSync(root + 'case-studies/' + c.slug, { recursive: true });
  writeFileSync(root + 'case-studies/' + c.slug + '/index.html', render(tpl, { ...base, base: '../../', isIndex: false,
    c: { ...c, crew: c.team.map(mate) }, others: cs.cases.filter(x => x.slug !== c.slug) }));
}
console.log((cs.cases.length + 1) + ' case study pages written');
