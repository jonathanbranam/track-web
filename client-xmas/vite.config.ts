import { defineConfig } from 'vite'
import { execSync } from 'child_process'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import devPorts from '@repo/config/dev-ports.json' with { type: 'json' }
import devTitle from '@repo/config/dev-title'

function git(command: string, fallback: string): string {
  try { return execSync(`git ${command}`, { encoding: 'utf-8' }).trim() } catch { return fallback }
}

// Not a PWA: players arrive by scanning a tag, which opens the browser.
export default defineConfig({
  // The release this bundle is, to compare with /api/version (src/update). Read
  // as scripts/build-deploy.sh writes version.json.
  define: {
    __COMMIT_SHA__: JSON.stringify(git('rev-parse --short HEAD', 'unknown')),
    __COMMIT_TIME__: JSON.stringify(git('log -1 --format=%cI', '')),
  },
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
