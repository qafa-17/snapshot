import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // works on GitHub Pages and inside the Windows app
  build: { target: 'es2022', chunkSizeWarningLimit: 800 },
});
