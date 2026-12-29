import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Run after npm run build. Serve only the generated public pages on loopback.
const baseURL = 'http://127.0.0.1:4793';
export default defineConfig({
  testMatch: 'portfolio.spec.mjs',
  outputDir: join(tmpdir(), 'luyao-portfolio-tests-' + process.pid),
  use: {
    baseURL,
    channel: existsSync('/Applications/Google Chrome.app') ? 'chrome' : undefined,
    viewport: { width: 1280, height: 800 },
  },
  webServer: {
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    command: 'python3 -m http.server 4793 --bind 127.0.0.1 --directory .vercel/output/static',
    url: baseURL + '/work/',
    stderr: 'ignore',
  },
});
