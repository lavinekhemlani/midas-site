/* Builds /platform/index.html from content/platform.json. Run: node build/platform.mjs. No dependencies. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from './render.mjs';
import { prodNav } from './shared.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = f => readFileSync(root + f, 'utf8');
const home = JSON.parse(read('content/home.json'));
const tpl = read('platform.template.html').replace('<!--NAV-->', read('build/partials/nav.html'));
mkdirSync(root + 'platform', { recursive: true });
writeFileSync(root + 'platform/index.html', render(tpl, { base: '../', nav: home.nav, footer: home.footer, prod: prodNav(),
  sol: JSON.parse(read('content/solutions.json')), cs: JSON.parse(read('content/cases.json')), pf: JSON.parse(read('content/platform.json')), mates: JSON.parse(read('content/teammates.json')).mates }));
console.log('platform/index.html written');
