import nkzw from '@nkzw/oxlint-config/vite-plus/with-sorting';
import fbtee from '@nkzw/vite-plugin-fbtee';
import { voidReact } from '@void/react/plugin';
import { defineConfig } from 'vite-plus';
import { voidPlugin } from 'void';
import { cardTypeIndex } from './scripts/card-type-index';
import { localCardAssets } from './scripts/local-card-assets';

export default defineConfig({
  // Prebundle Apollo before the first render so a delayed dependency reload
  // cannot split React between the page and the Worker renderer.
  environments: {
    client: { optimizeDeps: { include: ['@nkzw/design'] } },
    void_worker: { optimizeDeps: { include: ['@nkzw/design'] } },
  },
  fmt: {
    experimentalSortImports: { newlinesBetween: false },
    experimentalSortPackageJson: { sortScripts: true },
    ignorePatterns: [
      'dist/',
      '.void/',
      '.cloudflare/',
      '.wrangler/',
      '.void-wrangler.jsonc',
      'db/migrations/',
      'pnpm-lock.yaml',
      'src/german-card-details.json',
      'src/vs-card-details.json',
      'source_strings.json',
      'src/translations/',
      '.enum_manifest.json',
    ],
    singleQuote: true,
  },
  lint: {
    env: nkzw.env,
    extends: [nkzw],
    ignorePatterns: [
      'dist/',
      '.void/',
      '.cloudflare/',
      '.wrangler/',
      '.void-wrangler.jsonc',
      'db/migrations/',
      'vite.config.ts.timestamp-*',
    ],
    options: { typeCheck: true },
  },
  plugins: [
    cardTypeIndex(),
    localCardAssets(),
    fbtee(),
    ...(process.env.VITEST
      ? []
      : [
          voidPlugin(),
          voidReact({ prefetch: { defaultStrategy: 'hover' }, viewTransitions: true }),
        ]),
  ],
  resolve: { dedupe: ['react', 'react-dom'] },
  server: {
    host: '127.0.0.1',
    port: 5217,
    strictPort: true,
  },
  staged: { '*': 'vp check --fix' },
  test: { include: ['tests/**/*.test.ts'] },
});
