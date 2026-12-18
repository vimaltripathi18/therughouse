import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Copy, MessageCircle } from 'lucide-react'
import { useCart } from './cart'
import { products, settings } from './content'
import { orderMessage, resolveLine, validateAddress, whatsappUrl, type Address } from './domain'
import { CartContents } from './cart-contents'

const countries = ['India', 'United Kingdom', 'United States', 'United Arab Emirates', 'Australia', 'Canada', 'France', 'Germany', 'Italy', 'Netherlands', 'Saudi Arabia', 'Singapore', 'South Africa', 'Spain', 'Switzerland', 'Other']
const initial: Address = { country: 'India', name: '', phone: '', address: '', city: '', state: '', postal: '', notes: '' }
export function Checkout() {
  const cart = useCart()
  const [address, setAddress] = useState<Address>(initial), [errors, setErrors] = useState<Partial<Record<keyof Address, string>>>({})
  const [prepared, setPrepared] = useState(''), [copied, setCopied] = useState(false)
  const [otherCountry, setOtherCountry] = useState('')
  const valid = cart.lines.length > 0 && cart.lines.every(l => resolveLine(l, products).available)
  const url = prepared ? whatsappUrl(settings.whatsappNumber, prepared) : undefined
  const change = (field: keyof Address, value: string) => {
    setAddress(a => ({ ...a, [field]: value })); setErrors(e => ({ ...e, [field]: undefined })); setPrepared('')
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const delivery = { ...address, country: address.country === 'Other' ? otherCountry : address.country }
    const issues = validateAddress(delivery)
    setErrors(issues)
    if (Object.keys(issues).length || !valid) return
    const message = orderMessage(delivery, cart.lines, products)
    setPrepared(message)
    const link = whatsappUrl(settings.whatsappNumber, message)
    if (link) window.open(link, '_blank', 'noopener,noreferrer')
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(prepared); setCopied(true) } catch { setCopied(false) }
  }
  const field = (key: keyof Address, label: string, type = 'text', autoComplete?: string) => <label className="form-field">{label}
    <input type={type} autoComplete={autoComplete} value={address[key]} onChange={e => change(key, e.target.value)} aria-invalid={!!errors[key]} />
    {errors[key] && <span className="field-error">{errors[key]}</span>}
  </label>
  return <main className="section inner-page"><p className="eyebrow">Your selection</p><h1>Checkout</h1>
    {!valid ? <div className="empty-state"><h2>Check your cart</h2><p>Add an available rug and size before preparing an order.</p><Link className="button dark" to="/cart">View cart</Link></div> :
      <div className="checkout-layout"><div><h2>Delivery details</h2><form className="checkout-form" onSubmit={submit} noValidate>
        <label className="form-field">Country<select value={address.country} onChange={e => change('country', e.target.value)}>{countries.map(c => <option key={c}>{c}</option>)}</select></label>
        {address.country === 'Other' && <label className="form-field">Country name<input value={otherCountry} onChange={e => { setOtherCountry(e.target.value); setPrepared(''); setErrors(old => ({ ...old, country: undefined })) }} />{errors.country && <span className="field-error">{errors.country}</span>}</label>}
        {field('name', 'Full name', 'text', 'name')}{field('phone', 'Phone with country code', 'tel', 'tel')}
        {field('address', 'Street address', 'text', 'street-address')}{field('city', 'City', 'text', 'address-level2')}
        {field('state', address.country === 'India' ? 'State' : 'State / province', 'text', 'address-level1')}
        {field('postal', address.country === 'India' ? 'PIN code' : 'Postal code', 'text', 'postal-code')}
        <label className="form-field">Notes (optional)<textarea value={address.notes} onChange={e => change('notes', e.target.value)} rows={3} /></label>
        <button className="button dark" type="submit">Prepare WhatsApp message <ArrowRight size={18} /></button>
      </form></div><aside className="order-summary"><h2>Order summary</h2><CartContents compact /></aside></div>}
    {prepared && <section className="prepared-message" aria-live="polite"><h2>Your message is ready</h2><p>Your order is confirmed when The Rug House replies.</p>
      {!url && <p className="notice">WhatsApp number not set. Contact details are needed to send this message.</p>}
      <div className="drawer-actions">{url && <a className="button dark" href={url} target="_blank" rel="noreferrer"><MessageCircle size={18} /> Open WhatsApp</a>}
        <button className="button outline" onClick={copy}><Copy size={17} /> {copied ? 'Copied' : 'Copy order message'}</button></div>
      <textarea readOnly value={prepared} aria-label="Prepared order message" rows={9} />
    </section>}
  </main>
}
