// Product types — maps to WooCommerce REST API v3 product responses

export interface ProductImage {
  id: number
  src: string
  alt: string
  name: string
}

export interface ProductCategory {
  id: number
  name: string
  slug: string
}

export interface ProductAttribute {
  id: number
  name: string
  slug: string
  options: string[]
}

export interface ProductVariation {
  id: number
  price: string
  regular_price: string
  sale_price: string
  stock_status: 'instock' | 'outofstock' | 'onbackorder'
  stock_quantity: number | null
  attributes: { name: string; option: string }[]
  image?: ProductImage
}

export interface ProductColor {
  name: string
  hex: string
}

export interface Product {
  id: number
  name: string
  slug: string
  type: 'simple' | 'variable' | 'grouped' | 'external'
  status: 'publish' | 'draft' | 'pending'
  description: string
  short_description: string
  price: string
  regular_price: string
  sale_price: string
  on_sale: boolean
  date_created: string
  categories: ProductCategory[]
  images: ProductImage[]
  attributes: ProductAttribute[]
  variations: number[]
  average_rating: string
  rating_count: number
  stock_status: 'instock' | 'outofstock' | 'onbackorder'
  stock_quantity: number | null
  related_ids: number[]
}

// A child product in a grouped product
export interface GroupedChild {
  id: number
  name: string
  slug: string
  price: number
  compareAtPrice: number | null
  onSale: boolean
  image: string
  stockStatus: 'instock' | 'outofstock' | 'onbackorder'
}

// --- Normalized types used by front-end components ---

// A single product attribute with its display type
export interface NormalizedAttribute {
  name: string            // Display name: "Color", "Logo", "Material"
  slug: string            // WC slug: "pa_color", "pa_logo", or "Color"
  type: 'color' | 'buttons' | 'dropdown'  // How to render
  options: string[]        // Available values: ["Blue", "Green", "Red"]
}

// A single variation with normalized data
export interface NormalizedVariation {
  id: number
  price: number
  compareAtPrice: number | null
  onSale: boolean
  stockStatus: 'instock' | 'outofstock' | 'onbackorder'
  stockQuantity: number | null
  image: { src: string; alt: string } | null
  attributes: Record<string, string>  // { "Color": "Blue", "Logo": "Yes" }
}

// Normalized product for front-end use
export interface NormalizedProduct {
  id: number
  name: string
  slug: string
  type: 'simple' | 'variable' | 'grouped' | 'external'
  price: number
  priceMax: number | null           // For variable products: max price in range
  compareAtPrice: number | null
  onSale: boolean
  isNew: boolean
  category: string
  categorySlug: string
  categoryId: number | null
  image: string
  imageAlt: string
  images: { src: string; alt: string }[]
  badge: string | null
  rating: number
  reviewCount: number
  stockStatus: 'instock' | 'outofstock' | 'onbackorder'
  stockLabel: string
  // Dynamic attributes — replaces hardcoded colors/sizes
  attributes: NormalizedAttribute[]
  variations: NormalizedVariation[]
  // Grouped product children
  groupedChildren: GroupedChild[]
  // Legacy convenience accessors (derived from attributes)
  colors: ProductColor[]
  sizes: string[]
  description: string
  shortDescription: string
  sku: string
  externalUrl: string
  buttonText: string
  weight: string
  dimensions: { length: string; width: string; height: string } | null
}

export interface ProductsQueryParams {
  category?: string
  search?: string
  orderby?: 'date' | 'price' | 'popularity' | 'rating' | 'title'
  order?: 'asc' | 'desc'
  page?: number
  per_page?: number
  on_sale?: boolean
  featured?: boolean
}
