import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';

// Playground = the browsable catalog of every @pasipoti/ui component.
// Run: npm run playground   (dev)   |   npm run playground:build   (static build)
export default defineConfig({
  root: resolve(import.meta.dirname, 'playground'),
  plugins: [react(), tailwindcss()],
  server: { host: true, port: 5190, fs: { allow: [resolve(import.meta.dirname, '..')] } },
  build: { outDir: resolve(import.meta.dirname, 'playground-dist'), emptyOutDir: true },
});
