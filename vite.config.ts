import path from 'node:path'
import process from 'node:process'
import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

const drafts = process.env.DRAFTS === '1'

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],

  resolve: {
    alias: {
      'virtual:drafts': drafts
        ? path.resolve(import.meta.dirname, 'drafts/index.ts')
        : path.resolve(import.meta.dirname, 'src/writing/no-drafts.ts'),
    },
  },

  build: isSsrBuild
    ? {
        // Build-time prerender bundle, consumed by scripts/prerender.mjs.
        target: 'es2022',
        copyPublicDir: false,
        rollupOptions: {
          output: { entryFileNames: '[name].js' },
        },
      }
    : {
        target: 'es2020',
        ...(drafts ? { outDir: 'dist-drafts' } : {}),
        rollupOptions: {
          output: {
            manualChunks(id) {
              if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
                return 'react'
              }
            },
            entryFileNames: 'assets/[name]-[hash].js',
            chunkFileNames: 'assets/[name]-[hash].js',
            assetFileNames: 'assets/[name]-[hash][extname]',
          },
        },
      },
}))
