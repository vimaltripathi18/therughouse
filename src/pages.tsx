import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { ArrowRight, ChevronDown, Expand, MessageCircle, Minus, Plus, SlidersHorizontal } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import Markdown from 'react-markdown'
import { about, collections, contactPage, policies, products, settings } from './content'
import { belongsToCollection } from './types'
import { Overlay, Picture, ProductCard } from './components'
import { useCart } from './cart'
import { CartContents } from './cart-contents'
import { areaInSquareFeet, fromPrice, money, normaliseNumber, PRICE_PER_SQ_FT, sizeLabel, unitPrice } from './domain'
import type { Product, Size } from './types'

function SectionHeading({ eyebrow, title, link, label }: { eyebrow?: string; title: string; link?: string; label?: string }) {
  return <div className="section-heading"><div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h2>{title}</h2></div>
    {link && <Link className="under-link" to={link}>{label || 'View all'} <ArrowRight size={17} /></Link>}</div>
}
function Testimonials() {
  const testimonials = (settings.testimonials || []).filter(item => item.quote?.trim() && item.author?.trim())
  if (!testimonials.length) return null
  return <section className="section testimonials-section" aria-labelledby="testimonials-heading">
    <div className="section-heading"><div><p className="eyebrow">Customer stories</p><h2 id="testimonials-heading">Words from our customers</h2></div></div>
    <div className="testimonial-grid">{testimonials.map((item, index) => <figure className="testimonial" key={`${item.author}-${index}`}>
      <span className="quote-mark" aria-hidden="true">“</span>
      <blockquote><p>{item.quote}</p></blockquote>
      <figcaption><strong>{item.author}</strong>{item.location && <span>{item.location}</span>}</figcaption>
    </figure>)}</div>
  </section>
}
function WorkshopVideo() {
  const player = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [autoplay, setAutoplay] = useState(true)
  const [active, setActive] = useState(0)
  const clips = settings.craftVideos?.map(clip => clip.src).filter(Boolean) ?? (settings.craftVideo ? [settings.craftVideo] : [])
  useEffect(() => {
    setAutoplay(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    if (!player.current) return
    if (!('IntersectionObserver' in window)) { setReady(true); return }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setReady(true); observer.disconnect() }
    }, { rootMargin: '200px' })
    observer.observe(player.current)
    return () => observer.disconnect()
  }, [])
  if (!clips.length) return null
  return <div className="workshop-player" ref={player}>
    <video key={active} autoPlay={autoplay} muted loop={clips.length === 1} playsInline controls preload="none"
      src={ready ? clips[active] : undefined} aria-label={`Workshop clip ${active + 1} of ${clips.length}`}
      onEnded={() => { if (clips.length > 1) setActive(index => (index + 1) % clips.length) }} />
    {clips.length > 1 && <div className="clip-picker" role="group" aria-label="Choose a workshop clip">
      {clips.map((src, index) => <button key={`${src}-${index}`} type="button" aria-pressed={active === index}
        onClick={() => setActive(index)}>Clip {index + 1}</button>)}
    </div>}
  </div>
}
export function Home() {
  const hero = products.find(p => p.slug === settings.heroProduct) || products[0]
  const reduced = useReducedMotion()
  return <>
    {hero && <section className="hero">
      <div className="hero-copy"><p className="eyebrow"><span className="short-rule" /> The Rug House collection</p>
        <motion.h1 initial={reduced ? false : { opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55 }}>Rugs with a<br />point of view.</motion.h1>
        <p className="hero-description">Explore expressive rugs for living spaces, in a range of shapes, colours and sizes.</p>
        <Link className="button dark hero-button" to="/shop">Explore the collection <ArrowRight size={19} strokeWidth={1.7} /></Link>
      </div>
      <div className="hero-visual"><div className="hero-image"><Picture eager image={hero.images[1] || hero.images[0]} /></div>
        <div className="hero-caption"><span>{hero.name} / {collections.find(c => c.slug === hero.collection)?.name}</span><Link to={`/product/${hero.slug}`}>View rug <ArrowRight size={15} /></Link></div>
      </div>
    </section>}
    <section className="section collection-section"><SectionHeading eyebrow="Explore by shape" title="Shop by collection" link="/collections" label="All collections" />
      <div className="collection-grid">{collections.map(c => <Link className="collection-tile" key={c.slug} to={`/collections/${c.slug}`}>
        <Picture image={{ src: c.image, alt: c.name }} /><div className="collection-title"><h3>{c.name}</h3><ArrowRight size={22} /></div>
      </Link>)}</div>
    </section>
    <section className="section"><SectionHeading eyebrow="Selected designs" title="Featured rugs" link="/shop" label="Shop all rugs" />
      <div className="product-grid">{products.filter(p => p.featured).slice(0, 4).map(p => <ProductCard key={p.slug} product={p} />)}</div>
    </section>
    <section className="story-section"><div><p className="eyebrow">Our story</p><h2>Inside The Rug House</h2></div><div><p>{settings.story}</p><Link className="under-link" to="/about">Read our story <ArrowRight size={17} /></Link></div></section>
    <section className="section craft-section"><div><p className="eyebrow">From the workshop</p><h2>Craft in motion</h2><p>{settings.craftText}</p></div>
      <WorkshopVideo />
    </section>
    {products.find(p => p.slug === 'clay-horizon') && <section className="lifestyle-section">
      <Picture image={products.find(p => p.slug === 'clay-horizon')!.images[1] || products.find(p => p.slug === 'clay-horizon')!.images[0]} />
      <div><p className="eyebrow">Rugs in living spaces</p><h2>See the room come together.</h2>
        <Link className="under-link" to="/product/clay-horizon">Explore Clay Horizon <ArrowRight size={17} /></Link></div>
    </section>}
    <Testimonials />
  </>
}
export function Shop() {
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const q = params.get('q') || '', collection = params.get('collection') || '', sort = params.get('sort') || 'featured'
  const colour = params.get('colour') || '', shape = params.get('shape') || '', max = params.get('max') || ''
  const min = params.get('min') || '', material = params.get('material') || '', availability = params.get('availability') || '', size = params.get('size') || ''
  const set = (key: string, value: string) => { const next = new URLSearchParams(params); if (value) next.set(key, value); else next.delete(key); setParams(next, { replace: true }) }
  const filtered = useMemo(() => {
    const list = products.filter(p => {
      const text = [p.name, collections.find(c => c.slug === p.collection)?.name, ...p.colours || [], p.material, p.construction].join(' ').toLowerCase()
      const price = fromPrice(p)
      return text.includes(q.trim().toLowerCase()) && (!collection || p.collection === collection) && (!colour || p.colours?.includes(colour)) &&
        (!shape || p.sizes.some(s => s.shape === shape)) && (!size || p.sizes.some(s => s.id === size)) &&
        (!material || p.material === material) && (!availability || p.availability === availability) &&
        (!min || (price !== undefined && price >= Number(min))) && (!max || (price !== undefined && price <= Number(max)))
    })
    if (sort === 'price-low' || sort === 'price-high') list.sort((a, b) => {
      const x = fromPrice(a), y = fromPrice(b)
      if (x === undefined) return y === undefined ? 0 : 1
      if (y === undefined) return -1
      return sort === 'price-low' ? x - y : y - x
    })
    if (sort === 'newest') list.sort((a, b) => b.sortOrder - a.sortOrder)
    return list
  }, [q, collection, colour, shape, max, min, material, availability, size, sort])
  const colours = [...new Set(products.flatMap(p => p.colours || []))].sort()
  const materials = [...new Set(products.flatMap(p => p.material ? [p.material] : []))].sort()
  const sizes = [...new Map(products.flatMap(p => p.sizes.map(s => [s.id, s] as const))).values()]
  const availabilityOptions = [...new Set(products.map(p => p.availability))]
  const filters = <div className="filter-fields">
    <label>Collection<select value={collection} onChange={e => set('collection', e.target.value)}><option value="">All collections</option>{collections.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>
    <label>Shape<select value={shape} onChange={e => set('shape', e.target.value)}><option value="">All shapes</option><option value="round">Round</option><option value="rectangle">Rectangle</option><option value="oval">Oval</option><option value="runner">Runner</option><option value="irregular">Irregular</option></select></label>
    <label>Colour<select value={colour} onChange={e => set('colour', e.target.value)}><option value="">All colours</option>{colours.map(c => <option key={c}>{c}</option>)}</select></label>
    <label>Size<select value={size} onChange={e => set('size', e.target.value)}><option value="">All sizes</option>{sizes.map(s => <option key={s.id} value={s.id}>{sizeLabel(s)} · {s.shape}</option>)}</select></label>
    {materials.length > 0 && <label>Material<select value={material} onChange={e => set('material', e.target.value)}><option value="">All materials</option>{materials.map(m => <option key={m}>{m}</option>)}</select></label>}
    <label>Availability<select value={availability} onChange={e => set('availability', e.target.value)}><option value="">All availability</option>{availabilityOptions.map(a => <option key={a} value={a}>{a.replace('-', ' ')}</option>)}</select></label>
    {products.some(p => fromPrice(p) !== undefined) && <><label>Minimum price (₹)<input type="number" min="0" value={min} onChange={e => set('min', e.target.value)} /></label>
      <label>Maximum price (₹)<input type="number" min="0" value={max} onChange={e => set('max', e.target.value)} /></label></>}
    <button className="text-button" onClick={() => setParams(q ? { q } : {})}>Clear filters</button>
  </div>
  return <main className="section inner-page"><p className="eyebrow">The catalogue</p><h1>Shop rugs</h1>
    <div className="shop-toolbar"><input aria-label="Search rugs" placeholder="Search rugs" value={q} onChange={e => set('q', e.target.value)} />
      <button className="button outline filter-toggle" onClick={() => setFiltersOpen(true)}><SlidersHorizontal size={17} /> Filters</button>
      <label className="sort-label">Sort <select value={sort} onChange={e => set('sort', e.target.value)}><option value="featured">Featured</option><option value="price-low">Price low to high</option><option value="price-high">Price high to low</option><option value="newest">Newest</option></select></label>
    </div>
    <div className="shop-layout"><aside className="desktop-filters">{filters}</aside><div><p className="muted result-count">{filtered.length} rugs</p>
      {filtered.length ? <div className="product-grid shop-grid">{filtered.map(p => <ProductCard key={p.slug} product={p} />)}</div> : <div className="empty-state"><h2>No rugs found</h2><p>Try a different search or clear the filters.</p><button className="button outline" onClick={() => setParams({})}>Clear search and filters</button></div>}
    </div></div>
    {filtersOpen && <Overlay title="Filter rugs" side="bottom" close={() => setFiltersOpen(false)}>{filters}<button className="button dark" onClick={() => setFiltersOpen(false)}>Show {filtered.length} rugs</button></Overlay>}
  </main>
}
export function Collections() {
  return <main className="section inner-page"><p className="eyebrow">Explore by shape</p><h1>Collections</h1><div className="collection-grid">{collections.map(c => <Link className="collection-tile" key={c.slug} to={`/collections/${c.slug}`}><Picture image={{ src: c.image, alt: c.name }} /><div className="collection-title"><h3>{c.name}</h3><ArrowRight size={22} /></div></Link>)}</div></main>
}
export function CollectionPage() {
  const { slug } = useParams(), collection = collections.find(c => c.slug === slug)
  if (!collection) return <NotFound />
  const matching = products.filter(p => belongsToCollection(p, collection))
  return <main className="section inner-page"><Link className="back-link" to="/collections">← Collections</Link><p className="eyebrow">Collection</p><h1>{collection.name}</h1>
    {collection.description && <p>{collection.description}</p>}
    {matching.length ? <div className="product-grid">{matching.map(p => <ProductCard key={p.slug} product={p} />)}</div> :
      <div className="empty-state"><h2>No rugs in this collection yet</h2><p>Explore the full catalogue in the meantime.</p><Link className="button outline" to="/shop">Browse all rugs</Link></div>}</main>
}
function RoomDiagram({ size }: { size: Size }) {
  const [unit, setUnit] = useState<'cm' | 'ft'>('cm')
  const width = size.widthCm * .32, height = size.heightCm * .32
  return <div className="room-diagram"><div className="diagram-heading"><h3>Size in the room</h3><button className="text-button" onClick={() => setUnit(unit === 'cm' ? 'ft' : 'cm')}>{unit === 'cm' ? 'Show ft' : 'Show cm'}</button></div>
    <svg viewBox="0 0 320 230" role="img" aria-label={`Illustrative room plan for ${sizeLabel(size)}`}>
      <rect x="16" y="14" width="288" height="200" fill="#e7dfd0" stroke="#857868" />
      {size.shape === 'irregular' ? <path d="M.04 .3C.1 .05 .3 0 .48 .12S.9 .02 .98 .34 .82 .75 .66 .86 .3 1 .13 .77 .01 .48 .04 .3Z"
        transform={'translate(' + (320 - width) / 2 + ' ' + ((230 - height) / 2 + 8) + ') scale(' + width + ' ' + height + ')'} fill="#a6ad91" stroke="#657057" vectorEffect="non-scaling-stroke" /> :
        <rect x={(320 - width) / 2} y={(230 - height) / 2 + 8} width={width} height={height}
          rx={size.shape === 'oval' ? width / 2 : size.shape === 'round' ? Math.min(width, height) / 2 : 0}
          ry={size.shape === 'oval' ? height / 2 : undefined} fill="#a6ad91" stroke="#657057" />}
      <rect x="120" y="22" width="80" height="30" rx="5" fill="#f6f0e6" stroke="#857868" /><path d="M125 27 H195 M147 27 V47 M173 27 V47" stroke="#b5a994" fill="none" />
    </svg><p>{unit === 'cm' ? `${size.widthCm} × ${size.heightCm} cm` : `${(size.widthCm / 30.48).toFixed(1)} × ${(size.heightCm / 30.48).toFixed(1)} ft`} <span>· Illustrative room</span></p>
  </div>
}
export function ProductPage() {
  const { slug } = useParams(), product = products.find(p => p.slug === slug)
  return product ? <ProductDetail key={product.slug} product={product} /> : <NotFound />
}
function ProductDetail({ product }: { product: Product }) {
  const [imageIndex, setImageIndex] = useState(0), [sizeId, setSizeId] = useState(product.sizes[0]?.id || '')
  const [quantity, setQuantity] = useState(1), [zoom, setZoom] = useState(false)
  const cart = useCart(), size = product.sizes.find(s => s.id === sizeId), image = product.images[imageIndex]
  const price = size ? unitPrice(size, product) : undefined, number = normaliseNumber(settings.whatsappNumber)
  const unavailable = ['out-of-stock', 'discontinued'].includes(product.availability)
  return <main className="section product-page"><div className="breadcrumbs"><Link to="/shop">Shop rugs</Link><span>/</span><Link to={`/collections/${product.collection}`}>{collections.find(c => c.slug === product.collection)?.name}</Link><span>/</span><span>{product.name}</span></div>
    <div className="product-layout"><div className="gallery"><button className="gallery-main" onClick={() => setZoom(true)} aria-label="Enlarge image"><Picture eager image={image} />{image.isVisualisation && <span className="image-tag">Visualisation</span>}<span className="expand-icon"><Expand size={19} /></span></button>
      <div className="thumbnails">{product.images.map((im, i) => <button className={i === imageIndex ? 'selected' : ''} key={im.src} onClick={() => setImageIndex(i)} aria-label={`View image ${i + 1}`} aria-pressed={i === imageIndex}><Picture image={im} /></button>)}</div>
      {product.video && <video controls playsInline preload="none" src={product.video} />}
    </div><div className="product-details"><p className="eyebrow">{collections.find(c => c.slug === product.collection)?.name}</p><h1>{product.name}</h1>
      <p className="product-price">{price === undefined ? 'Price on request' : money(price) + ' / rug'}</p><p>{product.description}</p>
      {product.images.some(i => i.isVisualisation) && <p className="muted">Images marked Visualisation show the design in a styled setting.</p>}
      <label className="field-label" htmlFor="size">Size</label><div className="select-wrap"><select id="size" value={sizeId} onChange={e => setSizeId(e.target.value)}>{product.sizes.map(s => <option key={s.id} value={s.id}>{sizeLabel(s)} · {s.widthCm} × {s.heightCm} cm</option>)}</select><ChevronDown size={18} /></div>
      <span className="field-label" id="quantity-label">Quantity</span>
      <div className="quantity product-quantity" role="group" aria-labelledby="quantity-label">
        <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity(q => Math.max(1, q - 1))}><Minus size={17} /></button>
        <output aria-live="polite">{quantity}</output>
        <button type="button" aria-label="Increase quantity" disabled={quantity >= 99} onClick={() => setQuantity(q => Math.min(99, q + 1))}><Plus size={17} /></button>
      </div>
      {size && price !== undefined && <div className="price-breakdown" aria-live="polite">
        <p>{areaInSquareFeet(size)} sq ft × {money(PRICE_PER_SQ_FT)} per sq ft</p>
        {size.shape === 'irregular' && !size.areaSqFt && <p className="muted">Estimated using the enclosing rectangle.</p>}
        <div><span>Total for {quantity} {quantity === 1 ? 'rug' : 'rugs'}</span><strong>{money(price * quantity)}</strong></div>
      </div>}
      <button className="button dark add-button" disabled={!size || unavailable} onClick={() => size && cart.add(product.slug, size.id, quantity)}> {unavailable ? 'Unavailable' : 'Add to cart'} <ArrowRight size={18} /></button>
      {number && <a className="button outline add-button" target="_blank" rel="noreferrer" href={`https://wa.me/${number}?text=${encodeURIComponent(`Hello, I am interested in ${product.name}.`)}`}><MessageCircle size={18} /> Enquire on WhatsApp</a>}
      {size && <RoomDiagram size={size} />}
      {([['Material', product.material], ['Construction', product.construction], ['Care', product.care]] as const).filter(([, value]) => value).map(([label, value]) => <p key={label}><strong>{label}</strong> · {value}</p>)}
    </div></div>
    {zoom && <Overlay title={product.name} close={() => setZoom(false)}><div className="zoom-image"><Picture eager image={image} /></div></Overlay>}
  </main>
}
export function CartPage() { return <main className="section inner-page narrow-page"><p className="eyebrow">Your selection</p><h1>Your cart</h1><CartContents /><div className="drawer-actions"><Link className="button outline" to="/shop">Continue shopping</Link><CheckoutLink /></div></main> }
function CheckoutLink() {
  const cart = useCart()
  const valid = cart.lines.length > 0 && cart.lines.every(l => products.find(p => p.slug === l.product && !['out-of-stock', 'discontinued'].includes(p.availability) && p.sizes.some(s => s.id === l.size)))
  return valid ? <Link className="button dark" to="/checkout">Continue to checkout <ArrowRight size={17} /></Link> : null
}
export function About() {
  return <main className="inner-page about-page">
    <section className="section about-hero"><div><p className="eyebrow">Our story</p><h1>{about.headline}</h1><p className="about-tagline">{about.tagline}</p>
      <Link className="under-link" to="/shop">Explore rugs <ArrowRight size={17} /></Link></div>
      {about.image && <Picture eager image={{ src: about.image, alt: 'Rug in a living space' }} />}</section>
    <section className="section about-intro"><div className="policy-body"><Markdown>{about.introduction}</Markdown></div></section>
    <section className="section about-highlights"><p className="eyebrow">Our commitments</p><h2>{about.highlightsTitle}</h2>
      <div className="highlight-grid">{about.highlights.map(item => <div key={item.title}><h3>{item.title}</h3><p>{item.description}</p></div>)}</div></section>
    <section className="section about-intro"><div><h2>{about.closingTitle}</h2><div className="policy-body"><Markdown>{about.closing}</Markdown></div>
      <p className="about-tagline">{about.closingTagline}</p></div></section>
  </main>
}
export function Contact() {
  const number = normaliseNumber(settings.whatsappNumber)
  return <main className="section inner-page contact-page"><p className="eyebrow">Contact</p><h1>{contactPage.headline}</h1><p className="about-tagline">{contactPage.tagline}</p>
    <div className="contact-layout"><div className="policy-body"><Markdown>{contactPage.introduction}</Markdown>
      <h2>Worldwide enquiries</h2><p>{contactPage.worldwide}</p></div>
      <aside className="contact-details"><h2>Contact information</h2>
        {number && <><p>Phone / WhatsApp</p><a className="contact-value" href={'tel:+' + number}>{settings.whatsappNumber}</a>
          <a className="button dark" href={'https://wa.me/' + number} target="_blank" rel="noreferrer"><MessageCircle size={18} /> Message on WhatsApp</a></>}
        {settings.contactEmail && <><p>Email</p><a className="contact-value" href={'mailto:' + settings.contactEmail}>{settings.contactEmail}</a></>}
      </aside>
    </div>
  </main>
}
export function Policy() {
  const { slug } = useParams(), policy = policies.find(p => p.slug === slug)
  if (!policy) return <NotFound />
  return <main className="section inner-page editorial-page"><p className="eyebrow">Information</p><h1>{policy.title}</h1>{policy.draft && <p className="notice">Draft information</p>}<div className="policy-body"><Markdown>{policy.body}</Markdown></div></main>
}
export function NotFound() { const location = useLocation(); return <main className="section inner-page editorial-page"><p className="eyebrow">Page not found</p><h1>We couldn’t find that page.</h1><p>{location.pathname}</p><Link className="button dark" to="/">Return home</Link></main> }
