import type { CartLine, Product, Size } from './types'

export const sizeLabel = (size: Size) => size.label || `${size.widthCm} × ${size.heightCm} cm`
export const PRICE_PER_SQ_FT = 280
export function areaInSquareFeet(size: Size) {
  if (typeof size.areaSqFt === 'number' && Number.isFinite(size.areaSqFt) && size.areaSqFt > 0) return Math.round(size.areaSqFt * 100) / 100
  // Labels in the supplied catalogue use nominal feet. The centimetre values
  // are rounded, so prefer the feet label when it is explicitly present.
  const feet = size.label?.match(/^\s*(\d+(?:\.\d+)?)\s*['′]\s*[×x]\s*(\d+(?:\.\d+)?)\s*['′]\s*$/i)
  const width = feet ? Number(feet[1]) : size.widthCm / 30.48
  const height = feet ? Number(feet[2]) : size.heightCm / 30.48
  const area = width * height * (size.shape === 'round' || size.shape === 'oval' ? Math.PI / 4 : 1)
  return Math.round(area * 100) / 100
}
export const unitPrice = (size: Size, _product?: Product) => Math.round(areaInSquareFeet(size) * PRICE_PER_SQ_FT * 100) / 100
export const money = (price: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(price)
export function fromPrice(product: Product) {
  const prices = product.sizes.map(size => unitPrice(size, product)).filter((p): p is number => p !== undefined)
  return prices.length ? Math.min(...prices) : undefined
}
export function resolveLine(line: CartLine, products: Product[]) {
  const product = products.find(p => p.slug === line.product)
  const size = product?.sizes.find(s => s.id === line.size)
  const price = size ? unitPrice(size, product) : undefined
  const available = !!product && !!size && !['out-of-stock', 'discontinued'].includes(product.availability)
  return { ...line, productData: product, sizeData: size, unitPrice: price, total: price === undefined ? undefined : price * line.quantity, available }
}
export function readCart(raw: string | null, products: Product[]): CartLine[] {
  try {
    const parsed: unknown = JSON.parse(raw || '[]')
    if (!Array.isArray(parsed)) return []
    return parsed.filter((line): line is CartLine => !!line && typeof line.product === 'string' && typeof line.size === 'string' &&
      Number.isInteger(line.quantity) && line.quantity > 0 && line.quantity <= 99 && products.some(p => p.slug === line.product))
      .map(({ product, size, quantity }) => ({ product, size, quantity }))
  } catch { return [] }
}
export function normaliseNumber(value: string) {
  let number = value.replace(/[\s()\-]/g, '').replace(/^\+/, '').replace(/^00/, '')
  if (/^0?[6-9]\d{9}$/.test(number)) number = '91' + number.replace(/^0/, '')
  return /^\d{8,15}$/.test(number) ? number : undefined
}
export const whatsappUrl = (number: string, message: string) => {
  const phone = normaliseNumber(number)
  return phone ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}` : undefined
}
export type Address = { name: string; phone: string; address: string; city: string; state: string; postal: string; country: string; notes: string }
export function validateAddress(address: Address) {
  const errors: Partial<Record<keyof Address, string>> = {}
  for (const field of ['name', 'phone', 'address', 'city', 'state', 'postal', 'country'] as const) {
    if (!address[field].trim()) errors[field] = 'Please enter this field.'
  }
  if (address.phone && !/^\+?[\d\s()\-]{8,20}$/.test(address.phone.trim())) errors.phone = 'Enter a phone number with country code.'
  if (address.country === 'India' && address.postal && !/^\d{6}$/.test(address.postal.trim())) errors.postal = 'Enter a 6 digit PIN code.'
  return errors
}
export function orderMessage(address: Address, cart: CartLine[], products: Product[]) {
  const lines = cart.map(line => resolveLine(line, products))
  const total = lines.every(l => l.total !== undefined) ? lines.reduce((sum, l) => sum + (l.total || 0), 0) : undefined
  return [
    'Hello The Rug House, I would like to enquire about this order.', '',
    ...lines.map((line, index) => [
      (index + 1) + '. ' + (line.productData?.name || line.product),
      'Size: ' + (line.sizeData ? sizeLabel(line.sizeData) : 'Unavailable'),
      ...(line.sizeData ? ['Area per rug: ' + areaInSquareFeet(line.sizeData) + ' sq ft at ' + money(PRICE_PER_SQ_FT) + '/sq ft'] : []),
      'Quantity: ' + line.quantity,
      'Price: ' + (line.total === undefined ? 'Please quote' : money(line.total))
    ].join('\n')),
    '', `Subtotal: ${total === undefined ? 'Please quote' : money(total)}`, '',
    `Name: ${address.name}`, `Phone: ${address.phone}`, `Address: ${address.address}`,
    `City: ${address.city}`, `State / province: ${address.state}`, `Postal code: ${address.postal}`, `Country: ${address.country}`,
    ...(address.notes ? [`Notes: ${address.notes}`] : []), '',
    'Please confirm availability, delivery charges and payment steps.'
  ].join('\n')
}
