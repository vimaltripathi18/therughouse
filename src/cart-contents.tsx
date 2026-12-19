import { Link } from 'react-router-dom'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { Picture } from './components'
import { useCart } from './cart'
import { products } from './content'
import { areaInSquareFeet, money, resolveLine, sizeLabel } from './domain'

export function CartContents({ compact = false }: { compact?: boolean }) {
  const cart = useCart()
  const resolved = cart.lines.map(l => resolveLine(l, products))
  const priced = resolved.every(l => l.total !== undefined)
  const subtotal = resolved.reduce((sum, line) => sum + (line.total || 0), 0)
  if (!resolved.length) return <div className="empty-state"><h3>Your cart is empty</h3><p>Explore the collection to find a rug for your space.</p><Link className="button dark" to="/shop" onClick={() => cart.setDrawer(false)}>Explore rugs</Link></div>
  return <div className={`cart-contents ${compact ? 'compact' : ''}`}>
    {cart.notice && <p role="status" className="notice">{cart.notice}</p>}
    {resolved.map(line => <div className="cart-line" key={`${line.product}-${line.size}`}>
      {line.productData && <Link to={`/product/${line.product}`} onClick={() => cart.setDrawer(false)}><Picture image={line.productData.images[0]} /></Link>}
      <div className="cart-line-details"><h3>{line.productData?.name}</h3>
        {line.productData && <select aria-label={`Size for ${line.productData.name}`} value={line.size} onChange={e => cart.update(line.product, line.size, line.quantity, e.target.value)}>
          {!line.sizeData && <option value={line.size}>Size unavailable</option>}
          {line.productData.sizes.map(s => <option key={s.id} value={s.id}>{sizeLabel(s)}</option>)}
        </select>}
        {!line.available && <p className="notice">This item or size is unavailable. Choose another size or remove it.</p>}
        <div className="quantity"><button aria-label="Decrease quantity" disabled={line.quantity <= 1} onClick={() => cart.update(line.product, line.size, line.quantity - 1)}><Minus size={15} /></button><span>{line.quantity}</span><button aria-label="Increase quantity" disabled={line.quantity >= 99} onClick={() => cart.update(line.product, line.size, line.quantity + 1)}><Plus size={15} /></button></div>
        {line.sizeData && <small>{areaInSquareFeet(line.sizeData)} sq ft per rug</small>}
        <span>{line.total === undefined ? 'Price on request' : money(line.total)}</span>
        <button className="text-button remove" onClick={() => cart.remove(line.product, line.size)}><Trash2 size={15} /> Remove</button>
      </div>
    </div>)}
    <div className="subtotal"><span>Subtotal</span><strong>{priced ? money(subtotal) : 'Please quote'}</strong></div>
    <p className="muted">Delivery charges are confirmed on WhatsApp.</p>
  </div>
}
