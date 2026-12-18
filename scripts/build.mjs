import { build, createServer } from 'vite'
import { readFile, writeFile, mkdir, access } from 'node:fs/promises'
import path from 'node:path'
import { spawnSync } from 'node:child_process'

const images = spawnSync(process.execPath, ['scripts/images.mjs'], { stdio: 'inherit' })
if (images.status !== 0) process.exit(images.status || 1)
await build()
const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
try {
  const { render, routes, metadata, productSchema } = await server.ssrLoadModule('/src/entry-server.tsx')
  const { products, collections, settings } = await server.ssrLoadModule('/src/content.ts')
  const origin = (settings.siteUrl || process.env.URL || 'http://localhost:4173').replace(/\/$/, '')
  new URL(origin)
  const slugs = new Set()
  for (const product of products) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug) || slugs.has(product.slug)) throw new Error(`Invalid or duplicate product slug: ${product.slug}`)
    slugs.add(product.slug)
    if (!collections.some(c => c.slug === product.collection) || !product.images?.length || !product.sizes?.length) throw new Error(`Incomplete product: ${product.slug}`)
    if (new Set(product.sizes.map(s => s.id)).size !== product.sizes.length) throw new Error(`Duplicate size IDs: ${product.slug}`)
    for (const image of product.images) if (image.src.startsWith('/uploads/')) await access(path.join('public', image.src))
  }
  const template = await readFile('dist/index.html', 'utf8')
  for (const route of [...routes, '/404']) {
    const meta = metadata(route), canonical = `${origin}${route === '/' ? '/' : route}`
    const image = new URL(meta.image || '/', origin).href
    const noindex = ['/cart', '/checkout', '/404'].includes(route)
    const tags = [
      `<title>${escape(meta.title)}</title>`,
      `<meta name="description" content="${escape(meta.description)}">`,
      `<link rel="canonical" href="${escape(canonical)}">`,
      `<meta property="og:type" content="${meta.product ? 'product' : 'website'}">`,
      ...[['og:title', meta.title], ['og:description', meta.description], ['og:image', image], ['og:url', canonical]].map(([key, value]) => `<meta property="${key}" content="${escape(value)}">`),
      `<meta name="twitter:card" content="summary_large_image">`,
      `<meta name="twitter:title" content="${escape(meta.title)}">`,
      `<meta name="twitter:description" content="${escape(meta.description)}">`,
      `<meta name="twitter:image" content="${escape(image)}">`,
      ...(noindex ? ['<meta name="robots" content="noindex">'] : []),
    ]
    const schema = productSchema(meta, origin, route)
    if (schema) {
      const json = JSON.stringify(schema).replace(/</g, '\\u003c')
      tags.push(`<script id="product-data" type="application/ld+json">${json}</script>`)
    }
    const html = template.replace(/<title>.*?<\/title>/, tags.join('\n')).replace('<div id="root"></div>', `<div id="root">${render(route)}</div>`)
    const target = route === '/404' ? 'dist/404.html' : route === '/' ? 'dist/index.html' : `dist${route}/index.html`
    await mkdir(path.dirname(target), { recursive: true }); await writeFile(target, html)
  }
  const publicRoutes = routes.filter(r => !['/cart', '/checkout'].includes(r))
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${publicRoutes.map(r => `<url><loc>${escape(origin + (r === '/' ? '/' : r))}</loc></url>`).join('')}</urlset>`)
  await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`)
  console.log(`Prerendered ${routes.length} routes.`)
} finally { await server.close() }
await import('./verify-build.mjs')
