import { createRoot } from 'react-dom/client'
import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, BookOpen, FileText, LayoutDashboard, Layers3, Mail, MessageSquareQuote, Package, Plus, Settings2, Store } from 'lucide-react'
import '@fontsource-variable/newsreader'
import '@fontsource-variable/hanken-grotesk'
import './admin.css'
import { collections, products } from './content'
import { belongsToCollection } from './types'

const destinations = [
  { title: 'Rug catalogue', short: 'Rugs', path: '/collections/products', icon: Package, description: 'Edit rug details, photos, sizes and prices.' },
  { title: 'Collections', short: 'Collections', path: '/collections/collections', icon: Layers3, description: 'Organise rugs into collections and update their images.' },
  { title: 'Customer stories', short: 'Customer stories', path: '/collections/customer-stories/entries/testimonials', icon: MessageSquareQuote, description: 'Add customer quotes to the homepage.' },
  { title: 'Our story', short: 'Our story', path: '/collections/settings/entries/about', icon: BookOpen, description: 'Edit the story, image and commitments page.' },
  { title: 'Contact page', short: 'Contact page', path: '/collections/settings/entries/contact', icon: Mail, description: 'Edit the contact introduction and worldwide enquiries text.' },
  { title: 'Site settings', short: 'Site settings', path: '/collections/settings/entries/general', icon: Settings2, description: 'Update the brand story, contact details and homepage settings.' },
  { title: 'Policies', short: 'Policies', path: '/collections/policies', icon: FileText, description: 'Edit privacy, terms, shipping and returns information.' },
]
const editorLink = (path: string) => path === '/collections/collections'
  ? '/admin/?view=collections'
  : `/admin/?editor=1#${path}`
const collectionView = new URLSearchParams(window.location.search).get('view') === 'collections'
const selectedCollection = new URLSearchParams(window.location.search).get('collection')
const editing = new URLSearchParams(window.location.search).get('editor') === '1' || window.location.hash.startsWith('#/collections/')

function CollectionBrowser() {
  const collection = collections.find(c => c.slug === selectedCollection)
  if (!collection) return <section className="studio-section">
    <p className="studio-eyebrow">Store content</p><h1>Collections</h1>
    <p>Choose a collection to see its rugs and photos.</p>
    <div className="studio-collection-grid">{collections.map(c => {
      const count = products.filter(p => belongsToCollection(p, c)).length
      return <a key={c.slug} className="studio-collection-card" href={`/admin/?view=collections&collection=${encodeURIComponent(c.slug)}`}>
        <img src={c.image} alt="" /><strong>{c.name}</strong><small>{count} {count === 1 ? 'rug' : 'rugs'}</small>
      </a>
    })}</div>
    <a className="studio-text-link" href="/admin/?editor=1#/collections/collections">Manage collection details <ArrowRight size={16} /></a>
  </section>
  const rugs = products.filter(p => belongsToCollection(p, collection))
  return <section className="studio-section">
    <a className="studio-text-link" href="/admin/?view=collections">← All collections</a>
    <p className="studio-eyebrow">Collection</p><h1>{collection.name}</h1>
    <p>{rugs.length} {rugs.length === 1 ? 'rug' : 'rugs'} in this collection.</p>
    <a className="studio-primary" href={`/admin/?editor=1#/collections/collections/entries/${collection.slug}`}>Edit collection details</a>
    {rugs.length ? <div className="studio-collection-grid">{rugs.map(product => <article key={product.slug} className="studio-collection-card">
      <img src={product.images[0]?.src} alt={product.images[0]?.alt || product.name} />
      <strong>{product.name}</strong><small>{product.images.length} photos</small>
      <a className="studio-text-link" href={`/admin/?editor=1#/collections/products/entries/${product.slug}`}>Edit rug <ArrowRight size={16} /></a>
      <details><summary>View all photos</summary><div className="studio-photo-grid">{product.images.map((image, index) =>
        <img key={`${image.src}-${index}`} src={image.src} alt={image.alt || `${product.name}, photo ${index + 1}`} loading="lazy" />
      )}</div></details>
    </article>)}</div> : <p className="studio-empty">No rugs match this collection yet. Add a rug or edit an existing rug’s collection and shape.</p>}
  </section>
}
function Dashboard() {
  return <div className="studio">
    <aside className="studio-sidebar">
      <a className="studio-brand" href="/admin/">The Rug House<span>.</span></a>
      <p className="studio-brand-caption">Content studio</p>
      <nav aria-label="Content studio" className="studio-nav">
        <a className={!collectionView ? 'current' : ''} href="/admin/"><LayoutDashboard size={19} /> Dashboard</a>
        <p>Store content</p>
        {destinations.map(({ short, path, icon: Icon }) => <a key={path} className={collectionView && path === '/collections/collections' ? 'current' : ''} href={editorLink(path)}><Icon size={19} /> {short}</a>)}
      </nav>
      <div className="studio-sidebar-note"><BookOpen size={18} /><span>Changes appear after the site rebuilds.</span></div>
    </aside>
    <div className="studio-main">
      <header className="studio-top"><span>Content studio <span className="studio-divider">/</span> {collectionView ? 'Collections' : 'Dashboard'}</span>
        <a className="studio-view" href="/" target="_blank" rel="noreferrer"><Store size={17} /> View storefront <ArrowUpRight size={15} /></a>
      </header>
      <main className="studio-content">{collectionView ? <CollectionBrowser /> : <>
        <div className="studio-intro"><div><p className="studio-eyebrow">The Rug House</p><h1>Store dashboard</h1>
          <p>Manage your catalogue and storefront content in one place.</p></div>
          <a className="studio-primary" href={editorLink('/collections/products/new')}><Plus size={18} /> Add a rug</a>
        </div>
        <div className="studio-stats" aria-label="Content overview">
          <span><strong>{products.length}</strong> rugs</span><span><strong>{collections.length}</strong> collections</span>
        </div>
        <section className="studio-section"><div className="studio-section-heading"><div><p className="studio-eyebrow">Workspace</p><h2>What would you like to edit?</h2></div></div>
          <div className="studio-cards">{destinations.map(({ title, path, icon: Icon, description }) => <a className="studio-card" key={path} href={editorLink(path)}>
            <span className="studio-card-icon"><Icon size={21} strokeWidth={1.6} /></span><span className="studio-card-copy"><strong>{title}</strong><span>{description}</span></span><ArrowRight className="studio-card-arrow" size={18} />
          </a>)}</div>
        </section>
        <section className="studio-section"><div className="studio-section-heading"><div><p className="studio-eyebrow">Catalogue</p><h2>Rugs at a glance</h2></div>
          <a className="studio-text-link" href={editorLink('/collections/products')}>View all rugs <ArrowRight size={16} /></a></div>
          <div className="studio-rugs">{products.slice(0, 4).map(product => <a key={product.slug} href={editorLink(`/collections/products/entries/${product.slug}`)}>
            <img src={product.images[0].src} alt="" /><span><strong>{product.name}</strong><small>{collections.find(c => c.slug === product.collection)?.name}</small></span><span className="studio-edit">Edit <ArrowRight size={15} /></span>
          </a>)}</div>
        </section>
      </>}</main>
    </div>
  </div>
}
function EditorBar() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => { const update = () => setHash(window.location.hash); window.addEventListener('hashchange', update); return () => window.removeEventListener('hashchange', update) }, [])
  const active = destinations.find(d => hash.startsWith(`#${d.path.split('/').slice(0, 3).join('/')}`))
  return <div className="studio-bar"><a className="studio-bar-brand" href="/admin/">The Rug House<span>.</span></a>
    <span className="studio-bar-context">Content studio <span>/</span> {active?.short || 'Editor'}</span>
    <div className="studio-bar-actions"><a href="/admin/">Dashboard</a><details><summary>Content menu</summary><nav aria-label="Content menu">
      {destinations.map(({ short, path, icon: Icon }) => <a key={path} href={editorLink(path)} onClick={e => e.currentTarget.closest('details')?.removeAttribute('open')}><Icon size={16} /> {short}</a>)}
    </nav></details></div>
  </div>
}
if (editing) {
  createRoot(document.getElementById('studio-root')!).render(<EditorBar />)
  import('decap-cms-app').then(({ default: CMS }) => CMS.init())
} else {
  createRoot(document.getElementById('studio-root')!).render(<Dashboard />)
}
