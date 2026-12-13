import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'brand/bunon-favicon.png', 'brand/bunon-og.png', 'apple-touch-icon.png', 'icons/*.png', 'media/hero-poster.jpg', 'offline.html'],
      manifest: {
        name: 'BUNON — Woven with Intention',
        short_name: 'BUNON',
        description: "Premium men's Panjabi and contemporary fashion from Bangladesh. Woven with Intention.",
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#183B32',
        background_color: '#F6F3ED',
        lang: 'en',
        categories: ['shopping', 'lifestyle'],
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        screenshots: [
          {
            src: '/screenshots/mobile-home.png',
            sizes: '390x844',
            type: 'image/png',
            form_factor: 'narrow',
            label: 'BUNON mobile storefront',
          },
          {
            src: '/screenshots/desktop-home.png',
            sizes: '1280x720',
            type: 'image/png',
            form_factor: 'wide',
            label: 'BUNON desktop storefront',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2}', 'icons/*.png', 'brand/*.png', 'apple-touch-icon.png'],
        // The admin dashboard is never cached by the storefront service worker.
        globIgnores: ['admin/**', 'admin-assets/**', '**/admin-*.js'],
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/admin/, /^\/robots\.txt$/, /^\/media\/.*\.mp4$/],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: /\.(?:woff2?|ttf|otf)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'bunon-fonts',
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/images\.pexels\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'bunon-pexels-images',
              expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: ({ sameOrigin, url, request }) =>
              sameOrigin && request.destination === 'image' && !url.pathname.startsWith('/splash/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'bunon-local-images',
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Images & videos uploaded from the dashboard (Supabase Storage, public "media" bucket)
            urlPattern: /^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\/.*\.(?:png|jpe?g|webp|avif|gif|svg)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'bunon-media',
              expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^\/api\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'bunon-api',
              networkTimeoutSeconds: 5,
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  // React + React Router + Motion form the ~180 kB (gzip) core; every page except home is lazy-loaded.
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 600,
    // Two pages: the storefront (/) and the admin dashboard (/admin/)
    rollupOptions: { input: { main: resolve(__dirname, 'index.html'), admin: resolve(__dirname, 'admin/index.html') } },
  },
})
