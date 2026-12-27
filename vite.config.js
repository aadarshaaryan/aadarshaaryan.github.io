import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import process from 'node:process'

const rootDir = dirname(fileURLToPath(import.meta.url))
const SITE_URL_PLACEHOLDER = 'https://aadarshaaryan.github.io'

/**
 * Replaces the documented placeholder domain across built HTML and public SEO files
 * when VITE_SITE_URL is supplied in the build environment.
 */
function siteUrlPlugin() {
  const configuredUrl = (process.env.VITE_SITE_URL || SITE_URL_PLACEHOLDER).replace(
    /\/+$/,
    ''
  )

  return {
    name: 'portfolio-site-url',
    transformIndexHtml(html) {
      return html.replaceAll(SITE_URL_PLACEHOLDER, configuredUrl)
    },
    writeBundle(options) {
      if (configuredUrl === SITE_URL_PLACEHOLDER) return
      const outDir = options.dir || resolve(rootDir, 'dist')
      for (const file of ['robots.txt', 'sitemap.xml', 'llms.txt']) {
        const target = resolve(outDir, file)
        if (existsSync(target)) {
          const content = readFileSync(target, 'utf8')
          writeFileSync(target, content.replaceAll(SITE_URL_PLACEHOLDER, configuredUrl), 'utf8')
        }
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), siteUrlPlugin()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(rootDir, 'index.html'),
        notFound: resolve(rootDir, '404.html'),
      },
    },
  },
})
