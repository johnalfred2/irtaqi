import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    tailwindcss(),
    svelte(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,json}'],
        // The Tilawa engine chunk (recite mode) is fetched on demand, not precached
        globIgnores: ['**/web-*.js'],
      },
    }),
  ],
  base: process.env.VITE_BASE || './',
  server: {
    host: true,
  },
})
