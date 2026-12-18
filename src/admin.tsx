import { createRoot } from 'react-dom/client'
import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, BookOpen, FileText, LayoutDashboard, Layers3, MessageSquareQuote, Package, Plus, Settings2, Store } from 'lucide-react'
import '@fontsource-variable/newsreader'
import '@fontsource-variable/hanken-grotesk'
import './admin.css'
import { collections, products } from './content'

const destinations = [
  { title: 'Rug catalogue', short: 'Rugs', path: '/collections/products', icon: Package, description: 'Edit rug details, photos, sizes and prices.' },
  { title: 'Collections', short: 'Collections', path: '/collections/collections', icon: Layers3, description: 'Organise rugs into collections and update their images.' },
  { title: 'Customer stories', short: 'Customer stories', path: '/collections/customer-stories/entries/testimonials', icon: MessageSquareQuote, description: 'Add customer quotes to the homepage.' },
  { title: 'Site settings', short: 'Site settings', path: '/collections/settings/entries/general', icon: Settings2, description: 'Update the brand story, contact details and homepage settings.' },
  { title: 'Policies', short: 'Policies', path: '/collections/policies', icon: FileText, description: 'Edit privacy, terms, shipping and returns information.' },
]
const editorLink = (path: string) => `/admin/?editor=1#${path}`
const editing = new URLSearchParams(window.location.search).get('editor') === '1' || window.location.hash.startsWith('#/collections/')

function Dashboard() {
  return <div className="studio">
    <aside className="studio-sidebar">
      <a className="studio-brand" href="/admin/">The Rug House<span>.</span></a>
      <p className="studio-brand-caption">Content studio</p>
      <nav aria-label="Content studio" className="studio-nav">
        <a className="current" href="/admin/" aria-current="page"><LayoutDashboard size={19} /> Dashboard</a>
        <p>Store content</p>
        {destinations.map(({ short, path, icon: Icon }) => <a key={path} href={editorLink(path)}><Icon size={19} /> {short}</a>)}
      </nav>
      <div className="studio-sidebar-note"><BookOpen size={18} /><span>Changes appear after the site rebuilds.</span></div>
    </aside>
    <div className="studio-main">
      <header className="studio-top"><span>Content studio <span className="studio-divider">/</span> Dashboard</span>
        <a className="studio-view" href="/" target="_blank" rel="noreferrer"><Store size={17} /> View storefront <ArrowUpRight size={15} /></a>
      </header>
      <main className="studio-content">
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
      </main>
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
