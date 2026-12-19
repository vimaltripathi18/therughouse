import { useEffect, useRef, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowRight, Menu, Search, ShoppingBag, X, MessageCircle } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { collections, products, settings } from './content'
import { fromPrice, money, normaliseNumber } from './domain'
import { useCart } from './cart'
import type { Product, ProductImage } from './types'

export function Picture({ image, className = '', eager = false }: { image: ProductImage; className?: string; eager?: boolean }) {
  const base = image.src.startsWith('/uploads/') && /\.(jpe?g|png|webp)$/i.test(image.src) ? image.src.split('/').pop()!.replace(/\.[^.]+$/, '') : ''
  const set = (ext: string) => [480, 960, 1440].map(w => `/generated/${base}-${w}.${ext} ${w}w`).join(', ')
  return <picture className={`picture ${className}`}>
    {base && <><source type="image/avif" srcSet={set('avif')} sizes="(max-width: 700px) 100vw, (max-width: 1000px) 50vw, 40vw" />
      <source type="image/webp" srcSet={set('webp')} sizes="(max-width: 700px) 100vw, (max-width: 1000px) 50vw, 40vw" /></>}
    <img src={image.src} alt={image.alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} style={{ objectPosition: image.focalPoint || 'center' }} />
  </picture>
}
export function Overlay({ title, children, close, side = 'center' }: { title: string; children: ReactNode; close: () => void; side?: 'center' | 'right' | 'bottom' }) {
  const ref = useRef<HTMLDivElement>(null)
  const closeRef = useRef(close)
  closeRef.current = close
  const reduced = useReducedMotion()
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusable = () => Array.from(ref.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]') || [])
    focusable()[0]?.focus()
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeRef.current()
      if (event.key === 'Tab') {
        const items = focusable(), first = items[0], last = items[items.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
      }
    }
    document.addEventListener('keydown', key)
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', key); previous?.focus() }
  }, [])
  return <div className={`overlay overlay-${side}`} onMouseDown={event => { if (event.target === event.currentTarget) close() }}>
    <motion.div ref={ref} role="dialog" aria-modal="true" aria-label={title} className="overlay-panel"
      initial={reduced ? false : side === 'right' ? { x: 40, opacity: 0 } : { y: 12, opacity: 0 }} animate={{ x: 0, y: 0, opacity: 1 }} transition={{ duration: .2 }}>
      <div className="panel-heading"><h2>{title}</h2><button className="icon-button" onClick={close} aria-label="Close"><X size={21} /></button></div>
      {children}
    </motion.div>
  </div>
}
export function Header() {
  const { lines, setDrawer } = useCart()
  const [panel, setPanel] = usePanel()
  const location = useLocation()
  useEffect(() => { setPanel(null); window.scrollTo(0, 0) }, [location.pathname, setPanel])
  const count = lines.reduce((n, l) => n + l.quantity, 0)
  return <>
    {settings.announcement && <div className="announcement">{settings.announcement}</div>}
    <header className="site-header">
      <Link className="wordmark" to="/" aria-label="The Rug House home">The Rug House<span className="wordmark-dot">.</span></Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        <NavLink to="/shop">Shop rugs</NavLink><NavLink to="/collections">Collections</NavLink><NavLink to="/about">Our story</NavLink><NavLink to="/contact">Contact</NavLink>
      </nav>
      <div className="header-actions">
        <button className="icon-button" aria-label="Search rugs" onClick={() => setPanel('search')}><Search size={22} strokeWidth={1.6} /></button>
        <button className="bag-button" aria-label={`Open cart, ${count} items`} onClick={() => setDrawer(true)}><ShoppingBag size={22} strokeWidth={1.6} /><span>{count}</span></button>
        <button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setPanel('menu')}><Menu size={23} strokeWidth={1.6} /></button>
      </div>
    </header>
    {panel === 'search' && <Overlay title="Search rugs" close={() => setPanel(null)}><SearchForm close={() => setPanel(null)} /></Overlay>}
    {panel === 'menu' && <Overlay title="Menu" close={() => setPanel(null)} side="right"><nav className="mobile-nav">
      {[['Home', '/'], ['Shop rugs', '/shop'], ['Collections', '/collections'], ['Our story', '/about'], ['Contact', '/contact']].map(([name, path]) => <Link key={path} to={path} onClick={() => setPanel(null)}>{name}<ArrowRight size={18} /></Link>)}
    </nav></Overlay>}
  </>
}
import { useState, type Dispatch, type SetStateAction } from 'react'
import { useNavigate } from 'react-router-dom'
function usePanel(): [string | null, Dispatch<SetStateAction<string | null>>] { return useState<string | null>(null) }
function SearchForm({ close }: { close: () => void }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  return <form className="search-form" onSubmit={event => { event.preventDefault(); close(); navigate(`/shop?q=${encodeURIComponent(query.trim())}`) }}>
    <label htmlFor="search-query">Find a rug by name, colour or collection</label>
    <div className="input-row"><input id="search-query" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search rugs" /><button className="button dark" type="submit">Search <ArrowRight size={17} /></button></div>
  </form>
}
export function ProductCard({ product }: { product: Product }) {
  const price = fromPrice(product)
  return <Link className="product-card" to={`/product/${product.slug}`}>
    <div className="card-image"><Picture image={product.images[0]} /><span className="card-arrow"><ArrowRight size={19} /></span></div>
    <div className="card-info"><h3>{product.name}</h3><span>{price === undefined ? 'Price on request' : `From ${money(price)}`}</span></div>
    <p className="card-category">{collections.find(c => c.slug === product.collection)?.name || 'Rug collection'}</p>
  </Link>
}
export function Footer() {
  const number = normaliseNumber(settings.whatsappNumber)
  return <footer className="footer"><div className="footer-grid">
    <div><Link className="footer-mark" to="/">The Rug House.</Link><p>Rugs for considered living spaces.</p></div>
    <div><h3>Explore</h3><Link to="/shop">Shop rugs</Link><Link to="/collections">Collections</Link><Link to="/about">Our story</Link></div>
    <div><h3>Information</h3><Link to="/contact">Contact</Link><Link to="/policies/shipping-returns">Shipping and returns</Link><Link to="/policies/privacy">Privacy</Link><Link to="/policies/terms">Terms</Link>
      {settings.socialLinks?.map(link => <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label}</a>)}
    </div>
  </div><div className="footer-bottom"><span>© The Rug House</span><span>India and international enquiries</span></div>
    {number && <a className="whatsapp-float" href={`https://wa.me/${number}`} target="_blank" rel="noreferrer" aria-label="Contact on WhatsApp"><MessageCircle size={23} /></a>}
  </footer>
}
export function CartDrawer() {
  const cart = useCart()
  if (!cart.drawer) return null
  return <Overlay title="Your cart" close={() => cart.setDrawer(false)} side="right">
    <CartContents compact /><div className="drawer-actions">
      <Link className="button dark" to="/cart" onClick={() => cart.setDrawer(false)}>View cart <ArrowRight size={17} /></Link>
      {cart.lines.length > 0 && <Link className="button outline" to="/checkout" onClick={() => cart.setDrawer(false)}>Continue to checkout <ArrowRight size={17} /></Link>}
    </div>
  </Overlay>
}
import { CartContents } from './cart-contents'
export const findProduct = (slug?: string) => products.find(p => p.slug === slug)
