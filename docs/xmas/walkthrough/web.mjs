// The throwaway xmas site, from the pinned code (the current folder). Its own
// cache folder, so it can't disturb the preview's Vite.
import { createServer } from 'vite'
const repo = process.env.WT_ROOT
const server = await createServer({
  configFile: 'client-xmas/vite.config.ts',
  root: 'client-xmas',
  cacheDir: `${repo}/.agent-instance/walkthrough/vite-cache`,
  server: { host: true, strictPort: true, fs: { allow: [process.cwd(), `${repo}/node_modules`, `${repo}/packages`, `${repo}/.agent-instance/walkthrough/vite-cache`] } },
})
await server.listen()
server.printUrls()
