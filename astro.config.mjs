// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';
import rehypeArticleImages from './src/lib/rehype-article-images.mjs';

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
  integrations: [react(), markdoc(), keystatic(), sitemap({
    filter: (page) => !/^\/(?:stats|design|admin|api|keystatic|notes|404)(?:\/|$|\.html$)/.test(new URL(page).pathname),
  })],
});
