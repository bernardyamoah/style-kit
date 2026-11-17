import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The docs site for style-kit. It renders the registry components straight from
// ../registry and the tokens from ../css, so the docs can't drift from the kit.
const here = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      // the kit ships no tooltip; the site stands in for the project that
      // installed shadcn's own. This must come before the folder alias below.
      { find: /^@\/components\/ui\/tooltip$/, replacement: here('./src/shadcn/tooltip') },
      // the registry renders as it would in a project: @/components/ui/button
      { find: /^@\/components\/ui\//, replacement: here('../registry/ui') + '/' },
      { find: /^@\/hooks\//, replacement: here('../registry/hooks') + '/' },
      { find: '@', replacement: here('./src') },
      // absolute, so files in ../registry find the same Preact as the site
      { find: /^react-dom\/client$/, replacement: here('./node_modules/preact/compat/client.mjs') },
      { find: /^react-dom$/, replacement: here('./node_modules/preact/compat') },
      { find: /^react\/jsx-runtime$/, replacement: here('./node_modules/preact/jsx-runtime') },
      { find: /^react\/jsx-dev-runtime$/, replacement: here('./node_modules/preact/jsx-runtime') },
      { find: /^react$/, replacement: here('./node_modules/preact/compat') },
      // registry files live outside this folder; resolve their packages from here
      { find: /^skullet\/react$/, replacement: here('./node_modules/skullet/dist/react/index.mjs') },
      { find: /^cn$/, replacement: here('./node_modules/cn') },
      // the docs previews and the components share one copy of these
      ...['recharts', 'lucide-react'].map((p) => ({ find: new RegExp(`^${p}$`), replacement: here(`../node_modules/${p}`) })),
      { find: /^class-variance-authority$/, replacement: here('./node_modules/class-variance-authority') },
    ],
  },
  server: { port: 4321, fs: { allow: ['..'] } },
  preview: { port: 4321 },
  build: { target: 'es2022', cssCodeSplit: true, assetsInlineLimit: 0 },
})
