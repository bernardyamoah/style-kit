import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// A static site: the build is plain files in dist/ that Cloudflare serves as
// Worker static assets (see wrangler.jsonc).
export default defineConfig({
  plugins: [react()],
  // Preact in place of React DOM: same components, ~55 KB gzipped lighter
  resolve: {
    alias: [
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
      { find: /^react-dom\/client$/, replacement: 'preact/compat/client' },
      { find: /^react-dom$/, replacement: 'preact/compat' },
      { find: /^react\/jsx-runtime$/, replacement: 'preact/jsx-runtime' },
      { find: /^react\/jsx-dev-runtime$/, replacement: 'preact/jsx-dev-runtime' },
      { find: /^react$/, replacement: 'preact/compat' },
    ],
  },
  server: { port: __PORT__ },
  preview: { port: __PORT__ },
  // no inlined assets: fonts load per unicode-range, only when a glyph needs them
  build: { target: 'es2022', cssCodeSplit: true, assetsInlineLimit: 0 },
})
