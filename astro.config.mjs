import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// The canonical site is radio.reverb256.ca, but the frontend is published to
// GitHub Pages, which serves a project site under /<repo>/ until a custom
// domain is attached. Build with SITE_URL and BASE_PATH to target either:
//
//   SITE_URL=https://reverb256.github.io BASE_PATH=/radio-reverb256-ca npm run build
//
// Every internal link and asset URL reads import.meta.env.BASE_URL, so the
// same source works at the root and under the project path.
const site = process.env.SITE_URL || 'https://radio.reverb256.ca';
// Astro exposes BASE_URL without a trailing slash for a project path, so
// `${BASE_URL}og/site.jpg` became `…-caog/site.jpg`. Normalise it here: every
// consumer concatenates, so it must always end in exactly one slash.
const basePath = process.env.BASE_PATH || '/';
const base = basePath.endsWith('/') ? basePath : `${basePath}/`;

export default defineConfig({
  site,
  base,
  output: 'static',
  build: {
    format: 'directory',
    assets: 'assets',
  },
  vite: {
    plugins: [
      tailwindcss(),
    ],
    build: {
      rollupOptions: {
        output: {
          entryFileNames: 'assets/[name]-[hash].js',
          chunkFileNames: 'assets/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash].[ext]',
        },
      },
    },
  },
});
