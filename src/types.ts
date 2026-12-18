export type Shape = 'rectangle' | 'round' | 'runner'
export type Size = {
  id: string
  widthCm: number
  heightCm: number
  shape: Shape
  label?: string
  price?: number
  draftIndia?: number
  draftInternational?: number
}
export type ProductImage = { src: string; alt: string; isVisualisation?: boolean; focalPoint?: string }
export type Product = {
  slug: string
  name: string
  collection: string
  description: string
  images: ProductImage[]
  sizes: Size[]
  price?: number
  colours?: string[]
  material?: string
  construction?: string
  care?: string
  video?: string
  availability: 'on-request' | 'available' | 'out-of-stock' | 'discontinued'
  featured?: boolean
  bestseller?: boolean
  sortOrder: number
}
export type Collection = { slug: string; name: string; description?: string; image: string; sortOrder: number }
export type Settings = {
  announcement: string
  whatsappNumber: string
  siteUrl: string
  heroProduct: string
  story: string
  craftText: string
  craftVideo: string
  craftVideos?: { src: string }[]
  contactEmail?: string
  socialLinks?: { label: string; url: string }[]
  testimonials?: { quote: string; author: string; location?: string }[]
}
export type CartLine = { product: string; size: string; quantity: number }
