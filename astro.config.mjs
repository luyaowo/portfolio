// @ts-check
import { readFile, writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';
import rehypeArticleImages from './src/lib/rehype-article-images.mjs';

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

// https://astro.build/config
export default defineConfig({
  site: 'https://luyao.studio',
  adapter: vercel(),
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
    rehypePlugins: [rehypeArticleImages],
  },
  vite: {
    optimizeDeps: {
      // Keep the config fields and UI in the same dependency optimization pass.
      // Separate passes can instantiate two different Keystar contexts.
      include: ['@keystatic/core', '@keystatic/core/ui', '@keystatic/astro/ui'],
    },
  },
  integrations: [optionalRedirectSlashes(), react(), markdoc(), keystatic(), sitemap({
    filter: (page) => !/^\/(?:stats|design|admin|api|keystatic|notes|404)(?:\/|$|\.html$)/.test(new URL(page).pathname),
  })],
});
