import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { products } from './content'
import { readCart, resolveLine } from './domain'
import type { CartLine } from './types'

type CartContextType = {
  lines: CartLine[]; drawer: boolean; setDrawer: (value: boolean) => void
  add: (product: string, size: string, quantity: number) => void
  remove: (product: string, size: string) => void
  update: (product: string, size: string, quantity: number, nextSize?: string) => void
  notice: string
}
const CartContext = createContext<CartContextType | null>(null)
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([])
  const [loaded, setLoaded] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [notice, setNotice] = useState('')
  useEffect(() => {
    try {
      const raw = localStorage.getItem('rug-house-cart')
      const restored = readCart(raw, products)
      if (raw && JSON.parse(raw)?.length > restored.length) setNotice('Some saved items are no longer in the catalogue and were removed.')
      setLines(restored)
    } catch { setNotice('The saved cart could not be restored.') }
    setLoaded(true)
  }, [])
  useEffect(() => {
    if (loaded) try { localStorage.setItem('rug-house-cart', JSON.stringify(lines)) } catch { /* storage may be unavailable */ }
  }, [lines, loaded])
  const add = (product: string, size: string, quantity: number) => {
    if (!resolveLine({ product, size, quantity }, products).available) return
    setLines(old => {
      const found = old.find(l => l.product === product && l.size === size)
      return found ? old.map(l => l === found ? { ...l, quantity: Math.min(99, l.quantity + quantity) } : l) : [...old, { product, size, quantity: Math.min(99, Math.max(1, quantity)) }]
    })
    setDrawer(true)
  }
  const remove = (product: string, size: string) => setLines(old => old.filter(l => l.product !== product || l.size !== size))
  const update = (product: string, size: string, quantity: number, nextSize = size) => setLines(old => {
    const other = old.filter(l => l.product !== product || l.size !== size)
    const existing = other.find(l => l.product === product && l.size === nextSize)
    if (existing) return other.map(l => l === existing ? { ...l, quantity: Math.min(99, l.quantity + quantity) } : l)
    return [...other, { product, size: nextSize, quantity: Math.min(99, Math.max(1, quantity)) }]
  })
  return <CartContext.Provider value={{ lines, drawer, setDrawer, add, remove, update, notice }}>{children}</CartContext.Provider>
}
export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('CartProvider is required')
  return context
}
