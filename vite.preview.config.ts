import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

/** Provides a no-op SW registration module for the self-contained single-file preview build. */
function previewPwaStub(): Plugin {
  const virtualId = 'virtual:pwa-register/react'
  const resolvedId = `\0${virtualId}`
  return {
    name: 'preview-pwa-stub',
    resolveId(id) {
      if (id === virtualId) return resolvedId
      return null
    },
    load(id) {
      if (id === resolvedId) {
        return `
          export function useRegisterSW() {
            return {
              needRefresh: [false, () => {}],
              offlineReady: [false, () => {}],
              updateServiceWorker: async () => {},
            }
          }
        `
      }
      return null
    },
  }
}

/**
 * Review build: bundles the whole storefront into ONE self-contained HTML file
 * (scripts, styles and fonts inlined, hash-based routing) so it can be opened
 * by double-clicking — no server or `npm install` needed.
 * Photos still load from the image CDN, so an internet connection is required.
 */
export default defineConfig({
  plugins: [react(), previewPwaStub(), viteSingleFile()],
  define: { 'import.meta.env.VITE_HASH_ROUTER': JSON.stringify('1') },
  build: { outDir: 'dist-preview', assetsInlineLimit: 100_000_000, cssCodeSplit: false },
})
