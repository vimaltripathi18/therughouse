import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { existsSync } from 'node:fs'
import { resolve, join } from 'node:path'

export default defineConfig({
  plugins: [react(), {
    name: 'prerender-preview',
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url || '/', 'http://localhost')
        const route = decodeURIComponent(url.pathname).replace(/^\/+|\/+$/g, '')
        if (!route || route.includes('.') || route.includes('\\')) return next()
        const root = resolve('dist'), file = resolve(root, route, 'index.html')
        if (file.startsWith(root + '\\') || file.startsWith(root + '/')) {
          if (existsSync(file)) req.url = `/${join(route, 'index.html').replace(/\\/g, '/')}${url.search}`
        }
        next()
      })
    },
  }],
  build: { rollupOptions: { input: { storefront: 'index.html', admin: 'admin/index.html' } } },
})
