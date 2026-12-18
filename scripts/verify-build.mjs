import { readFile, readdir, access } from 'node:fs/promises'
import assert from 'node:assert/strict'
import path from 'node:path'

async function jsonFolder(folder) {
  const names = (await readdir(folder)).filter(n => n.endsWith('.json'))
  return Promise.all(names.map(n => readFile(path.join(folder, n), 'utf8').then(JSON.parse)))
}
const products = await jsonFolder('content/products'), collections = await jsonFolder('content/collections')
const sitemap = await readFile('dist/sitemap.xml', 'utf8')
const titles = new Set()
for (const product of products) {
  const route = `/product/${product.slug}`
  const html = await readFile(`dist${route}/index.html`, 'utf8')
  const title = html.match(/<title>(.*?)<\/title>/)?.[1]
  assert.ok(title && !titles.has(title), `Missing or duplicate title for ${route}`)
  titles.add(title)
  for (const pattern of [/name="description" content="[^"]+"/, /rel="canonical" href="https?:\/\//,
    /property="og:title" content="[^"]+"/, /property="og:description" content="[^"]+"/, /property="og:image" content="https?:\/\//]) {
    assert.match(html, pattern, `Missing metadata for ${route}`)
  }
  assert.ok(sitemap.includes(`${route}</loc>`), `Missing sitemap entry for ${route}`)
  for (const image of product.images) if (image.src.startsWith('/uploads/')) await access(path.join('dist', image.src))
}
for (const collection of collections) assert.ok(sitemap.includes(`/collections/${collection.slug}</loc>`))
assert.ok(!sitemap.includes('/admin') && !sitemap.includes('/checkout') && !sitemap.includes('/cart'))
console.log(`Checked prerendered metadata and sitemap for ${products.length} products.`)
