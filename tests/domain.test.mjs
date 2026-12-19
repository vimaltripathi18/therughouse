import test from 'node:test'
import assert from 'node:assert/strict'
import { fromPrice, normaliseNumber, orderMessage, readCart, resolveLine, validateAddress, whatsappUrl } from '../src/domain.ts'

const product = {
  slug: 'test-rug', name: 'Test rug', collection: 'round-rugs', description: 'Test', images: [],
  availability: 'available', sortOrder: 1, price: 100,
  sizes: [{ id: 'small', widthCm: 61, heightCm: 61, shape: 'round', areaSqFt: 1 }, { id: 'large', widthCm: 152, heightCm: 152, shape: 'round', areaSqFt: 2 }]
}
const address = { name: 'Asha & Co', phone: '+91 9876543210', address: '1 Main Street', city: 'Delhi', state: 'Delhi', postal: '110001', country: 'India', notes: 'Please call' }
test('area based prices resolve consistently', () => {
  assert.equal(fromPrice(product), 280)
  assert.equal(resolveLine({ product: 'test-rug', size: 'large', quantity: 2 }, [product]).total, 1120)
  assert.equal(resolveLine({ product: 'test-rug', size: 'removed', quantity: 1 }, [product]).available, false)
})
test('restored carts ignore stored prices and drop removed products', () => {
  const raw = JSON.stringify([{ product: 'test-rug', size: 'small', quantity: 2, price: 1 }, { product: 'gone', size: 's', quantity: 1 }])
  assert.deepEqual(readCart(raw, [product]), [{ product: 'test-rug', size: 'small', quantity: 2 }])
  assert.deepEqual(readCart('invalid', [product]), [])
  assert.equal(readCart('[{"product":"test-rug","size":"small","quantity":-1}]', [product]).length, 0)
})
test('size labels may change without changing a saved size ID', () => {
  const changed = { ...product, sizes: [{ ...product.sizes[0], label: 'New label' }] }
  assert.equal(resolveLine({ product: 'test-rug', size: 'small', quantity: 1 }, [changed]).available, true)
})
test('unavailable products cannot be checked out', () => {
  assert.equal(resolveLine({ product: 'test-rug', size: 'small', quantity: 1 }, [{ ...product, availability: 'discontinued' }]).available, false)
})
test('WhatsApp numbers and message encoding', () => {
  for (const number of ['+91 98765 43210', '098765-43210', '9876543210', '919876543210']) assert.equal(normaliseNumber(number), '919876543210')
  assert.equal(normaliseNumber('YOUR_WHATSAPP_NUMBER'), undefined)
  const message = '₹ & # ? % “नमस्ते”\n🌿'
  const url = new URL(whatsappUrl('+91 98765 43210', message))
  assert.equal(url.searchParams.get('text'), message)
})
test('single and multiple item messages use resolved totals', () => {
  const lines = [{ product: 'test-rug', size: 'small', quantity: 1 }, { product: 'test-rug', size: 'large', quantity: 2 }]
  const message = orderMessage(address, lines, [product])
  assert.match(message, /2\. Test rug/)
  assert.match(message, /Subtotal: ₹1,400/)
  assert.match(message, /Country: India/)
  assert.match(orderMessage(address, lines.slice(0, 1), [product]), /Subtotal: ₹280/)
})
test('India PIN and required delivery fields are validated', () => {
  assert.deepEqual(validateAddress(address), {})
  assert.ok(validateAddress({ ...address, postal: '123' }).postal)
  assert.ok(validateAddress({ ...address, name: '' }).name)
  assert.deepEqual(validateAddress({ ...address, country: 'United Kingdom', postal: 'SW1A 1AA' }), {})
})
