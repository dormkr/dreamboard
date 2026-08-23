import { build } from 'vite'

// Bundle the smoke entry for Node (SSR-style) so JSX + ESM resolve.
await build({
  logLevel: 'error',
  build: {
    ssr: 'smoke/entry.jsx',
    outDir: 'smoke/dist',
    emptyOutDir: true,
  },
})
console.log('smoke bundle built')
