import { Route, Routes } from 'react-router-dom'
import { CartProvider } from './cart'
import { CartDrawer, Footer, Header } from './components'
import { About, CartPage, CollectionPage, Collections, Contact, Home, NotFound, Policy, ProductPage, Shop } from './pages'
import { Checkout } from './checkout'
import { RouteMetadata } from './RouteMetadata'

export function App() {
  return <CartProvider><RouteMetadata /><a className="skip-link" href="#main-content">Skip to content</a><Header />
    <div id="main-content"><Routes>
      <Route path="/" element={<Home />} /><Route path="/shop" element={<Shop />} />
      <Route path="/collections" element={<Collections />} /><Route path="/collections/:slug" element={<CollectionPage />} />
      <Route path="/product/:slug" element={<ProductPage />} /><Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<Checkout />} /><Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} /><Route path="/policies/:slug" element={<Policy />} />
      <Route path="*" element={<NotFound />} />
    </Routes></div><Footer /><CartDrawer />
  </CartProvider>
}
