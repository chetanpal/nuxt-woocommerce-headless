// Cart types — maps to WooCommerce Store API cart responses

export interface CartItemImage {
  id: number
  src: string
  thumbnail: string
  alt: string
}

export interface CartItem {
  key: string
  id: number
  name: string
  slug: string
  quantity: number
  price: number
  line_total: number
  image: CartItemImage
  variation: { attribute: string; value: string }[]
  // Derived display fields
  color: string
  size: string
}

export interface CartTotals {
  subtotal: number
  shipping: number
  discount: number
  tax: number
  total: number
  currency: string
  currencySymbol: string
}

export interface CartCoupon {
  code: string
  discount: number
  discountFormatted: string
}

export interface ShippingRate {
  rateId: string
  name: string
  methodId: string
  price: number
  selected: boolean
}

export interface Cart {
  items: CartItem[]
  totals: CartTotals
  coupons: CartCoupon[]
  shippingRates: ShippingRate[]
  shippingMethodName: string
  needsShipping: boolean
  itemCount: number
  freeShippingThreshold: number
  freeShippingRemaining: number | null
}

export interface AddToCartPayload {
  productId: number
  quantity: number
  variation?: { attribute: string; value: string }[]
}
