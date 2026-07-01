// Normalize raw WooCommerce product data into the NormalizedProduct shape
// expected by front-end components.

interface RawWcImage {
  id: number
  src: string
  alt: string
  name: string
}

interface RawWcAttribute {
  id: number
  name: string
  slug: string
  position: number
  visible: boolean
  variation: boolean
  options: string[]
}

interface RawWcVariation {
  id: number
  price: string
  regular_price: string
  sale_price: string
  on_sale: boolean
  stock_status: 'instock' | 'outofstock' | 'onbackorder'
  stock_quantity: number | null
  attributes: { id: number; name: string; slug: string; option: string }[]
  image?: RawWcImage
}

interface RawWcProduct {
  id: number
  name: string
  slug: string
  type: 'simple' | 'variable' | 'grouped' | 'external'
  price: string
  regular_price: string
  sale_price: string
  on_sale: boolean
  date_created: string
  categories: { id: number; name: string; slug: string }[]
  images: RawWcImage[]
  attributes: RawWcAttribute[]
  average_rating: string
  rating_count: number
  stock_status: 'instock' | 'outofstock' | 'onbackorder'
  stock_quantity: number | null
  description: string
  short_description: string
  external_url?: string
  button_text?: string
  grouped_products?: number[]
  variations?: number[]
  sku?: string
  weight?: string
  dimensions?: { length: string; width: string; height: string }
  price_html?: string
  // Populated by our API when we fetch variations
  _variations?: RawWcVariation[]
  // Populated by our API when we fetch grouped children
  _groupedChildren?: RawWcProduct[]
  [key: string]: unknown
}

interface NormalizedAttribute {
  name: string
  slug: string
  type: 'color' | 'buttons' | 'dropdown'
  options: string[]
}

interface NormalizedVariation {
  id: number
  price: number
  compareAtPrice: number | null
  onSale: boolean
  stockStatus: 'instock' | 'outofstock' | 'onbackorder'
  stockQuantity: number | null
  image: { src: string; alt: string } | null
  attributes: Record<string, string>
}

interface NormalizedProduct {
  id: number
  name: string
  slug: string
  type: 'simple' | 'variable' | 'grouped' | 'external'
  price: number
  priceMax: number | null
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
  stockStatus: string
  stockLabel: string
  attributes: NormalizedAttribute[]
  variations: NormalizedVariation[]
  groupedChildren: {
    id: number
    name: string
    slug: string
    price: number
    compareAtPrice: number | null
    onSale: boolean
    image: string
    stockStatus: 'instock' | 'outofstock' | 'onbackorder'
  }[]
  colors: { name: string; hex: string }[]
  sizes: string[]
  description: string
  shortDescription: string
  sku: string
  externalUrl: string
  buttonText: string
  weight: string
  dimensions: { length: string; width: string; height: string } | null
}

function isNewProduct(dateCreated: string, thresholdDays = 30): boolean {
  const created = new Date(dateCreated)
  const now = new Date()
  const diffMs = now.getTime() - created.getTime()
  const diffDays = diffMs / (1000 * 60 * 60 * 24)
  return diffDays <= thresholdDays
}

// Map common color names to hex values
const COLOR_HEX_MAP: Record<string, string> = {
  black: '#1A1A15',
  white: '#FFFFFF',
  red: '#C0392B',
  blue: '#2980B9',
  green: '#27AE60',
  yellow: '#F1C40F',
  orange: '#E67E22',
  purple: '#8E44AD',
  pink: '#E91E8A',
  grey: '#95A5A6',
  gray: '#95A5A6',
  brown: '#8B4513',
  navy: '#1B2A4A',
  beige: '#D4C5A9',
  cream: '#FFFDD0',
  tan: '#D2B48C',
  olive: '#808000',
  maroon: '#800000',
  coral: '#FF7F50',
  teal: '#008080',
  ivory: '#FFFFF0',
  charcoal: '#36454F',
  burgundy: '#800020',
  camel: '#C19A6B',
  khaki: '#C3B091',
  sand: '#C2B280',
  slate: '#708090',
  stone: '#928E85',
  sage: '#9CAF88',
  rust: '#B7410E',
  wine: '#722F37',
  midnight: '#191970',
  forest: '#228B22',
  denim: '#1560BD',
  oatmeal: '#D8C8A8',
  chocolate: '#3C1414',
  espresso: '#3C1414',
  pewter: '#8E9196',
  silver: '#C0C0C0',
  gold: '#D4AF37',
}

function resolveColorHex(name: string): string {
  const lower = name.toLowerCase().trim()
  return COLOR_HEX_MAP[lower] || '#CCCCCC'
}

// Slugs/names that indicate a "color" type attribute
const COLOR_IDENTIFIERS = ['pa_colour', 'pa_color', 'colour', 'color']

// Slugs/names that indicate a "size" type attribute — render as button chips
const SIZE_IDENTIFIERS = ['pa_size', 'size']

function detectAttributeType(attr: RawWcAttribute): 'color' | 'buttons' | 'dropdown' {
  const slug = (attr.slug || '').toLowerCase()
  const name = (attr.name || '').toLowerCase()

  if (COLOR_IDENTIFIERS.includes(slug) || COLOR_IDENTIFIERS.includes(name)) return 'color'
  if (SIZE_IDENTIFIERS.includes(slug) || SIZE_IDENTIFIERS.includes(name)) return 'buttons'

  // Heuristic: if few options (≤6), use buttons; otherwise use dropdown
  if (attr.options.length <= 6) return 'buttons'
  return 'dropdown'
}

function normalizeVariation(raw: RawWcVariation): NormalizedVariation {
  const price = parseFloat(raw.price) || 0
  const regularPrice = parseFloat(raw.regular_price) || 0
  const salePrice = parseFloat(raw.sale_price) || 0

  const attrs: Record<string, string> = {}
  for (const a of raw.attributes || []) {
    // Use the display name as key for matching with NormalizedAttribute.name
    attrs[a.name] = a.option
  }

  return {
    id: raw.id,
    price,
    compareAtPrice: raw.on_sale && regularPrice > salePrice ? regularPrice : null,
    onSale: raw.on_sale ?? (salePrice > 0 && regularPrice > salePrice),
    stockStatus: raw.stock_status || 'instock',
    stockQuantity: raw.stock_quantity,
    image: raw.image?.src ? { src: raw.image.src, alt: raw.image.alt || '' } : null,
    attributes: attrs,
  }
}

export function normalizeProduct(raw: RawWcProduct): NormalizedProduct {
  const price = parseFloat(raw.price) || 0
  const regularPrice = parseFloat(raw.regular_price) || 0
  const salePrice = parseFloat(raw.sale_price) || 0

  // Normalize all variation attributes
  const variationAttrs = (raw.attributes || []).filter(a => a.variation)
  const normalizedAttributes: NormalizedAttribute[] = variationAttrs.map(attr => ({
    name: attr.name,
    slug: attr.slug || attr.name,
    type: detectAttributeType(attr),
    options: attr.options || [],
  }))

  // Normalize variations if available
  const normalizedVariations: NormalizedVariation[] = (raw._variations || []).map(normalizeVariation)

  // Normalize grouped product children
  const groupedChildren = (raw._groupedChildren || []).map((child) => {
    const childPrice = parseFloat(child.price) || 0
    const childRegular = parseFloat(child.regular_price) || 0
    const childSale = parseFloat(child.sale_price) || 0
    return {
      id: child.id,
      name: child.name,
      slug: child.slug,
      price: childPrice,
      compareAtPrice: child.on_sale && childRegular > childSale ? childRegular : null,
      onSale: child.on_sale,
      image: child.images?.[0]?.src || '',
      stockStatus: (child.stock_status || 'instock') as 'instock' | 'outofstock' | 'onbackorder',
    }
  })

  // Calculate price range for variable and grouped products
  let priceMax: number | null = null
  if (raw.type === 'variable') {
    if (normalizedVariations.length > 0) {
      const prices = normalizedVariations.map(v => v.price).filter(p => p > 0)
      if (prices.length > 1) {
        const min = Math.min(...prices)
        const max = Math.max(...prices)
        if (max > min) priceMax = max
      }
    }
    else if (raw.price_html) {
      // Fallback: parse price_html for range on listing pages
      const amounts = (raw.price_html as string).match(/[\d,.]+/g)
      if (amounts && amounts.length >= 2) {
        const max = parseFloat(amounts[amounts.length - 1].replace(/,/g, ''))
        if (!isNaN(max) && max > price) priceMax = max
      }
    }
  }
  else if (raw.type === 'grouped' && groupedChildren.length > 0) {
    const childPrices = groupedChildren.map(c => c.price).filter(p => p > 0)
    if (childPrices.length > 0) {
      const min = Math.min(...childPrices)
      const max = Math.max(...childPrices)
      if (max > min) priceMax = max
    }
  }

  // Legacy color/size extraction for backward compat
  const colorAttr = variationAttrs.find(a =>
    COLOR_IDENTIFIERS.includes((a.slug || '').toLowerCase())
    || COLOR_IDENTIFIERS.includes((a.name || '').toLowerCase()),
  )
  const sizeAttr = variationAttrs.find(a =>
    SIZE_IDENTIFIERS.includes((a.slug || '').toLowerCase())
    || SIZE_IDENTIFIERS.includes((a.name || '').toLowerCase()),
  )

  let badge: string | null = null
  if (raw.on_sale) badge = 'Sale'
  else if (raw.date_created && isNewProduct(raw.date_created)) badge = 'New'

  let stockLabel = 'In stock'
  if (raw.stock_status === 'outofstock') stockLabel = 'Out of stock'
  else if (raw.stock_quantity !== null && raw.stock_quantity <= 3) stockLabel = 'Low stock'

  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    type: raw.type || 'simple',
    price,
    priceMax,
    compareAtPrice: raw.on_sale && regularPrice > salePrice ? regularPrice : null,
    onSale: raw.on_sale,
    isNew: raw.date_created ? isNewProduct(raw.date_created) : false,
    category: raw.categories?.[0]?.name || '',
    categorySlug: raw.categories?.[0]?.slug || '',
    categoryId: raw.categories?.[0]?.id || null,
    image: raw.images?.[0]?.src || '',
    imageAlt: raw.images?.[0]?.alt || raw.name,
    images: (raw.images || []).map(img => ({ src: img.src, alt: img.alt || raw.name })),
    badge,
    rating: parseFloat(raw.average_rating) || 0,
    reviewCount: raw.rating_count || 0,
    stockStatus: raw.stock_status || 'instock',
    stockLabel,
    attributes: normalizedAttributes,
    variations: normalizedVariations,
    groupedChildren,
    colors: colorAttr?.options?.map(name => ({ name, hex: resolveColorHex(name) })) || [],
    sizes: sizeAttr?.options || [],
    description: raw.description || '',
    shortDescription: raw.short_description || '',
    sku: raw.sku || '',
    externalUrl: raw.external_url || '',
    buttonText: raw.button_text || '',
    weight: raw.weight || '',
    dimensions: raw.dimensions?.length || raw.dimensions?.width || raw.dimensions?.height
      ? raw.dimensions
      : null,
  }
}

export function normalizeProducts(rawProducts: RawWcProduct[]): NormalizedProduct[] {
  return rawProducts.map(normalizeProduct)
}
