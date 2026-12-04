/* Builds /integrations/index.html from content/integrations.json. Run: node build/integrations.mjs. No dependencies. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from './render.mjs';
import { prodNav } from './shared.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = f => readFileSync(root + f, 'utf8');
const home = JSON.parse(read('content/home.json'));
const cs = JSON.parse(read('content/cases.json'));
const ig = JSON.parse(read('content/integrations.json'));
ig.items = ig.items.map(i => ({ ...i, nologo: !i.logo }));
const tpl = read('integrations.template.html').replace('<!--NAV-->', read('build/partials/nav.html'));
mkdirSync(root + 'integrations', { recursive: true });
writeFileSync(root + 'integrations/index.html', render(tpl, { base: '../', nav: home.nav, footer: home.footer, prod: prodNav(), cs, sol: JSON.parse(read('content/solutions.json')), ig }));
console.log('integrations/index.html written');
