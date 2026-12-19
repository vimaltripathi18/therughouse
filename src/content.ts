import { parse } from 'yaml'
import type { Product, Collection, Settings } from './types'
import settingsData from '../content/settings.json'
import testimonialsData from '../content/testimonials.json'
import aboutData from '../content/about.json'
import contactData from '../content/contact.json'

const productFiles = import.meta.glob('../content/products/*.json', { eager: true, import: 'default' })
const collectionFiles = import.meta.glob('../content/collections/*.json', { eager: true, import: 'default' })
const policyFiles = import.meta.glob('../content/policies/*.md', { eager: true, query: '?raw', import: 'default' })
export const products = (Object.values(productFiles) as Product[]).sort((a, b) => a.sortOrder - b.sortOrder)
export const collections = (Object.values(collectionFiles) as Collection[]).sort((a, b) => a.sortOrder - b.sortOrder)
export const settings = { ...settingsData, testimonials: testimonialsData.testimonials } as Settings
export const about = aboutData
export const contactPage = contactData
export const policies = Object.entries(policyFiles).map(([path, raw]) => {
  const match = String(raw).match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  const meta = match ? parse(match[1]) as { title: string; slug: string; draft?: boolean } : { title: '', slug: path.split('/').pop()!.replace('.md', '') }
  return { ...meta, body: match?.[2] ?? String(raw) }
})
