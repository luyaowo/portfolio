import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { test } from 'node:test';

// Run after npm run build to check the rules that Vercel will receive.
const output = new URL('../.vercel/output/', import.meta.url);
const { routes } = JSON.parse(await readFile(new URL('config.json', output), 'utf8'));

const legacyPaths = {
  '/essays': '/writing',
  '/essays/macbook-review': '/writing/macbook-review',
  '/essays/spline': '/study/spline',
  '/essays/ui-history': '/study/ui-history',
  '/ai-design': '/writing',
  '/ai-design/agent': '/writing/agent',
  '/design-study': '/study',
  '/design-study/card': '/study/card',
  '/ai': '/visual',
  '/work/2025': '/work/work-in-progress-inventory',
  '/work/article-2025-10-01': '/work/operations-dashboard',
  '/work/app': '/work/internet-hospital-patient-app',
  '/work/article-2026-01-01': '/work/new-year-campaign',
};

for (const [from, to] of Object.entries(legacyPaths)) {
  test(`${from} redirects with or without a trailing slash`, async () => {
    for (const pathname of [from, `${from}/`]) {
      const rule = routes.find(({ src }) => src && new RegExp(src).test(pathname));
      assert.equal(rule?.status, 301, pathname);
      const captures = pathname.match(new RegExp(rule.src));
      const destination = rule.headers.Location.replace(/\$(\d+)/g, (_, index) => captures[Number(index)]);
      assert.equal(destination, to, pathname);
      await access(new URL(`static${destination}/index.html`, output));
    }
  });
}

test('a current article is served without a redirect', async () => {
  const pathname = '/writing/agent';
  const redirect = routes.find(({ src, headers }) => headers?.Location && new RegExp(src).test(pathname));
  assert.equal(redirect, undefined);
  await access(new URL(`static${pathname}/index.html`, output));
});
