/**
 * Vite plugin: puts "(dev)" in front of the page title on any Vite dev server (local dev and
 * the preview), to tell its tabs from production's. `apply: 'serve'` keeps it out of builds.
 * Plain JS because the Vite configs load it through Node.
 * @returns {import('vite').Plugin}
 */
export default function devTitle() {
  return {
    name: 'dev-title',
    apply: 'serve',
    transformIndexHtml: (html) => html.replace('<title>', '<title>(dev) '),
  }
}
