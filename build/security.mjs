/* Builds /security/index.html from content/security.json. Run: node build/security.mjs. No dependencies. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from './render.mjs';
import { prodNav } from './shared.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = f => readFileSync(root + f, 'utf8');
const home = JSON.parse(read('content/home.json'));
const tpl = read('security.template.html').replace('<!--NAV-->', read('build/partials/nav.html'));
mkdirSync(root + 'security', { recursive: true });
writeFileSync(root + 'security/index.html', render(tpl, { base: '../', nav: home.nav, footer: home.footer, prod: prodNav(),
  sol: JSON.parse(read('content/solutions.json')), cs: JSON.parse(read('content/cases.json')), sec: JSON.parse(read('content/security.json')) }));
console.log('security/index.html written');
