import { copyFileSync, mkdirSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

function githubPagesRoutesPlugin(): Plugin {
  return {
    name: 'github-pages-routes',
    closeBundle() {
      const distDir = resolve(__dirname, 'dist')
      const indexHtml = resolve(distDir, 'index.html')
      if (!existsSync(indexHtml)) return
      for (const route of ['checklist', 'talk']) {
        const routeDir = resolve(distDir, route)
        mkdirSync(routeDir, { recursive: true })
        copyFileSync(indexHtml, resolve(routeDir, 'index.html'))
      }
      copyFileSync(indexHtml, resolve(distDir, '404.html'))
    },
  }
}

const isGitHubPages = process.env.GITHUB_ACTIONS === 'true'
const base = isGitHubPages ? '/DAPA-START/' : '/'

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,webp,png,svg,webmanifest}'],
        navigateFallback: `${base}index.html`,
      },
    }),
    githubPagesRoutesPlugin(),
  ],
})
