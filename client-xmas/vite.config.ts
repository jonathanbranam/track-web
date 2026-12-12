import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import devPorts from '@repo/config/dev-ports.json' with { type: 'json' }
import devTitle from '@repo/config/dev-title'

// Not a PWA: players arrive by scanning a tag, which opens the browser.
export default defineConfig({
  plugins: [react(), tailwindcss(), devTitle()],
  base: '/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    // Overridable for a throwaway instance — see docs/dev-second-instance.md.
    port: Number(process.env.VITE_DEV_PORT ?? devPorts.xmas),
    allowedHosts: true,
    proxy: {
      '/api': process.env.VITE_API_TARGET ?? 'http://localhost:3000',
    },
  },
})
