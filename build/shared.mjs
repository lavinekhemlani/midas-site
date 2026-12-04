/* Data the shared nav needs on every page. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
export function prodNav(current = null) {
  const p = JSON.parse(readFileSync(root + 'content/product.json', 'utf8'));
  return { ...p, cols: p.groups.map(g => ({ ...g, items: p.items.filter(i => i.group === g.id).map(i => ({ ...i, current: i.slug === current })) })) };
}
