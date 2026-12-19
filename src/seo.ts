import { about, contactPage, collections, policies, products, settings } from './content'
import { fromPrice } from './domain'

export function metadata(path: string) {
  const clean = path.replace(/\/$/, '') || '/'
  const product = products.find(p => clean === `/product/${p.slug}`)
  const collection = collections.find(c => clean === `/collections/${c.slug}`)
  const policy = policies.find(p => clean === `/policies/${p.slug}`)
  const names: Record<string, string> = { '/': 'Rugs with a point of view', '/shop': 'Shop rugs', '/collections': 'Collections', '/cart': 'Your cart', '/checkout': 'Checkout', '/about': 'Our story', '/contact': 'Contact' }
  const name = product?.name || collection?.name || policy?.title || names[clean] || 'Page not found'
  const hero = products.find(p => p.slug === settings.heroProduct)
  const pageDescription = clean === '/about' ? about.tagline : clean === '/contact' ? contactPage.tagline : undefined
  return { title: `${name} | The Rug House`, description: product?.description || collection?.description || pageDescription || `Explore ${name.toLowerCase()} at The Rug House. Browse rugs and enquire about sizes and delivery.`,
    image: product?.images[0]?.src || (collection?.image.endsWith('.svg') ? undefined : collection?.image) || hero?.images[1]?.src || hero?.images[0]?.src || '',
    product: product ? { name: product.name, description: product.description, price: fromPrice(product), availability: product.availability } : undefined }
}

export function productSchema(meta: ReturnType<typeof metadata>, origin: string, path: string) {
  const product = meta.product
  if (!product || product.price === undefined || product.availability === 'on-request') return undefined
  const availability = product.availability === 'available' ? 'InStock' : product.availability === 'discontinued' ? 'Discontinued' : 'OutOfStock'
  return { '@context': 'https://schema.org', '@type': 'Product', name: product.name, description: product.description,
    image: new URL(meta.image || '/', origin).href,
    offers: { '@type': 'Offer', price: product.price, priceCurrency: 'INR', availability: `https://schema.org/${availability}`, url: `${origin}${path}` } }
}
