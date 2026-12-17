/* Builds /industries/retail/index.html from content/industries.json. Story cards take their headline, link and figure from content/cases.json.
   Run: node build/industries.mjs. No dependencies. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from './render.mjs';
import { prodNav } from './shared.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = f => readFileSync(root + f, 'utf8');
const json = f => JSON.parse(read(f));
const home = json('content/home.json'), cs = json('content/cases.json');
const r = json('content/industries.json').retail;
const find = (list, key, v, what) => { const x = list.find(i => i[key] === v); if (!x) throw new Error('Unknown ' + what + ': ' + v); return x; };

const page = { ...r, stories: r.stories.map(s => ({ ...find(cs.cases, 'slug', s.slug, 'case'), ...s })) };
const tpl = read('industries.template.html').replace('<!--NAV-->', () => read('build/partials/nav.html'));
const html = render(tpl, { nav: home.nav, footer: home.footer, prod: prodNav(), cs, sol: json('content/solutions.json'), base: '../../', r: page });
mkdirSync(root + 'industries/retail', { recursive: true });
writeFileSync(root + 'industries/retail/index.html', html);
console.log('industries/retail written');
