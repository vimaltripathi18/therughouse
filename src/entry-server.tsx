import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import { App } from './App'
import { collections, policies, products, settings } from './content'

export function render(path: string) { return renderToString(<StaticRouter location={path}><App /></StaticRouter>) }
export const routes = ['/', '/shop', '/collections', '/cart', '/checkout', '/about', '/contact',
  ...collections.map(c => `/collections/${c.slug}`), ...products.map(p => `/product/${p.slug}`), ...policies.map(p => `/policies/${p.slug}`)]
export { metadata, productSchema } from './seo'
