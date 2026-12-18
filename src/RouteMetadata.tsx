import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { metadata, productSchema } from './seo'

export function RouteMetadata() {
  const { pathname } = useLocation()
  useEffect(() => {
    const meta = metadata(pathname)
    document.title = meta.title
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    const origin = canonical ? new URL(canonical.href).origin : window.location.origin
    const url = `${origin}${pathname}`
    if (canonical) canonical.href = url
    const values: [string, string, string][] = [
      ['property', 'og:title', meta.title], ['property', 'og:description', meta.description],
      ['property', 'og:image', new URL(meta.image || '/', origin).href], ['property', 'og:url', url],
      ['property', 'og:type', meta.product ? 'product' : 'website'],
      ['name', 'description', meta.description], ['name', 'twitter:title', meta.title],
      ['name', 'twitter:description', meta.description], ['name', 'twitter:image', new URL(meta.image || '/', origin).href],
    ]
    for (const [attribute, key, value] of values) {
      let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
      if (!element) { element = document.createElement('meta'); element.setAttribute(attribute, key); document.head.append(element) }
      element.content = value
    }
    const robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]')
    if (['/cart', '/checkout'].includes(pathname)) {
      const tag = robots || document.createElement('meta')
      tag.name = 'robots'; tag.content = 'noindex'
      if (!robots) document.head.append(tag)
    } else robots?.remove()
    document.getElementById('product-data')?.remove()
    const schema = productSchema(meta, origin, pathname)
    if (schema) {
      const script = document.createElement('script')
      script.id = 'product-data'; script.type = 'application/ld+json'; script.textContent = JSON.stringify(schema)
      document.head.append(script)
    }
  }, [pathname])
  return null
}
