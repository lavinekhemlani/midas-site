/* Builds /industries/retail/index.html from content/industries.json. Story cards come from content/cases.json,
   integration tiles from content/integrations.json and the four trust cards from content/teammates.json.
   Run: node build/industries.mjs. No dependencies. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from './render.mjs';
import { prodNav } from './shared.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = f => readFileSync(root + f, 'utf8');
const json = f => JSON.parse(read(f));
const home = json('content/home.json'), cs = json('content/cases.json'), ig = json('content/integrations.json'), team = json('content/teammates.json');
const r = json('content/industries.json').retail;
const find = (list, key, v, what) => { const x = list.find(i => i[key] === v); if (!x) throw new Error('Unknown ' + what + ': ' + v); return x; };

const page = { ...r,
  tiles: r.tiles.map(n => find(ig.items, 'name', n, 'integration')),
  stories: r.stories.map(s => ({ ...find(cs.cases, 'slug', s.slug, 'case'), photo: s.photo, pat: s.slug })) };
const tpl = read('industries.template.html').replace('<!--NAV-->', () => read('build/partials/nav.html'));
const html = render(tpl, { nav: home.nav, footer: home.footer, prod: prodNav(), cs, sol: json('content/solutions.json'), team, base: '../../', r: page });
mkdirSync(root + 'industries/retail', { recursive: true });
writeFileSync(root + 'industries/retail/index.html', html);
console.log('industries/retail written');
