import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { execSync } from 'child_process'
import devPorts from '@repo/config/dev-ports.json' with { type: 'json' }
import devTitle from '@repo/config/dev-title'

function gitSha(): string {
  try { return execSync('git rev-parse --short HEAD', { encoding: 'utf-8' }).trim() } catch { return 'dev' }
}

export default defineConfig({
  define: {
    __COMMIT_SHA__: JSON.stringify(gitSha()),
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  plugins: [
    react(),
    tailwindcss(),
    devTitle(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Watch',
        short_name: 'Watch',
        description: 'Watch party coordinator',
        display: 'standalone',
        background_color: '#111827',
        theme_color: '#111827',
      },
    }),
  ],
  base: '/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    port: Number(process.env.VITE_DEV_PORT ?? devPorts.watch),
    allowedHosts: true,
    proxy: {
      '/api': process.env.VITE_API_TARGET ?? 'http://localhost:3000',
    },
  },
})
