import { defineConfig } from 'vite';

// GitHub Pages serves the site from /<repo>/; local dev stays at /.
export default defineConfig({
  base: process.env.PAGES_BASE || '/',
});
