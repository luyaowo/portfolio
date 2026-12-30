// @ts-check
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import react from '@astrojs/react';
import { unified } from '@astrojs/markdown-remark';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';
import rehypeArticleImages from './src/lib/rehype-article-images.mjs';

// Only expose the day of the latest committed content change, never the build time.
async function contentDates() {
  const dates = new Map();
  const sections = ['src/content/writing', 'src/content/study', 'src/content/work'];
  let history;
  try {
    history = execFileSync('git', [
      'log', '--format=%cs %P', '--name-only', '--no-renames', '--', ...sections,
    ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    console.warn('[sitemap] Git history unavailable, omitting lastmod.');
    return dates;
  }

  const seen = new Set();
  let day;
  for (const line of history.split('\n')) {
    if (/^\d{4}-/.test(line)) {
      // A shallow clone boundary looks like a root commit touching every file.
      const [date, parent] = line.split(' ');
      day = parent ? date : undefined;
      continue;
    }
    const match = line.match(/^src\/content\/(writing|study|work)\/([^/]+)\//);
    if (!day || !match || seen.has(match[0])) continue;
    seen.add(match[0]);
    const source = await readFile(match[0] + 'index.md', 'utf8').catch(() => null);
    if (!source) continue; // Removed or moved directory.
    const frontmatter = source.split(/^---\s*$/m, 2)[1];
    const slug = frontmatter?.match(/^slug:[ \t]*['"]?([\w-]+)['"]?\s*$/m)?.[1]
      ?? match[2].replaceAll('.', '');
    dates.set(`/${match[1]}/${slug}/`, day);
  }
  return dates;
}

/** @type {ReturnType<typeof contentDates> | undefined} */
let sitemapDates;

/** @returns {import('astro').AstroIntegration} */
function optionalRedirectSlashes() {
  /** @type {URL | undefined} */
  let output;
  return {
    name: 'optional-redirect-slashes',
    hooks: {
      'astro:config:done': ({ config }) => {
        if (config.trailingSlash === 'ignore') {
          output = new URL('./.vercel/output/config.json', config.root);
        }
      },
      'astro:build:done': async () => {
        if (!output) return;
        const manifest = JSON.parse(await readFile(output, 'utf8'));
        // Match Astro's trailingSlash policy in the Vercel adapter's redirect rules.
        for (const route of manifest.routes) {
          if (route.status === 301 && route.headers?.Location && route.src?.endsWith('$') && !route.src.endsWith('/?$')) {
            route.src = `${route.src.slice(0, -1)}/?$`;
          }
        }
        await writeFile(output, JSON.stringify(manifest, null, 2) + '\n');
      },
    },
  };
}

const isBuild = process.argv.includes('build') || process.env.VERCEL === '1';

// https://astro.build/config
export default defineConfig({
  site: 'https://luyao.studio',
  adapter: vercel(),
  compressHTML: true,
  redirects: {
    '/essays': '/writing',
    '/essays/spline': '/study/spline',
    '/essays/ui-history': '/study/ui-history',
    '/essays/[...slug]': '/writing/[...slug]',
    '/ai-design': '/writing',
    '/ai-design/[...slug]': '/writing/[...slug]',
    '/design-study': '/study',
    '/design-study/[...slug]': '/study/[...slug]',
    '/ai': '/visual',
    '/work/2025': '/work/work-in-progress-inventory',
    '/work/article-2025-10-01': '/work/operations-dashboard',
    '/work/app': '/work/internet-hospital-patient-app',
    '/work/article-2026-01-01': '/work/new-year-campaign',
  },
  image: {
    service: { entrypoint: './src/lib/image-service.mjs' },
  },
  markdown: {
    processor: unified({ rehypePlugins: [rehypeArticleImages] }),
  },
  ...(isBuild ? {} : {
    vite: {
      optimizeDeps: {
        // Keep the config fields and UI in the same dependency optimization pass.
        // Separate passes can instantiate two different Keystar contexts.
        include: ['@keystatic/core', '@keystatic/core/ui', '@keystatic/astro/ui'],
      },
    },
  }),
  integrations: [
    optionalRedirectSlashes(),
    markdoc(),
    ...(isBuild ? [] : [react(), keystatic()]),
    sitemap({
      filter: (page) => !/^\/(?:stats|design|admin|api|keystatic|notes|404)(?:\/|$|\.html$)/.test(new URL(page).pathname),
      async serialize(item) {
        sitemapDates ??= contentDates();
        const lastmod = (await sitemapDates).get(new URL(item.url).pathname);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
});
