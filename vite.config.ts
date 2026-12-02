import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [tailwindcss()],
  // `public/` is build output (`build:storybook` writes the Pages site there),
  // not a source of static assets. Storybook 11 copies Vite's public dir into
  // its build, which fails when that dir is also the output dir.
  publicDir: false,
  resolve: {
    alias: {
      // Registry sources import siblings as `@/components/ui/<name>` — the
      // path the shadcn CLI emits for a consumer's default aliases — so map
      // that prefix onto `registry/nebari/ui` ahead of the `@/*` catch-all.
      '@/components/ui': resolve(__dirname, './registry/nebari/ui'),
      '@': resolve(__dirname, './registry/nebari'),
    },
  },
});
