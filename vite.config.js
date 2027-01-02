import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  root: 'site',
  publicDir: 'public',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'site/index.html'),
        mapOffline: resolve(import.meta.dirname, 'site/map-offline.html'),
      },
    },
  },
});
