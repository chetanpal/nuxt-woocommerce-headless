// Products composable — fetch, filter, sort, paginate products from WC REST API.

import type { NormalizedProduct, Product, ProductsQueryParams } from '~/types/product'

export function useProducts(params?: Ref<ProductsQueryParams> | ProductsQueryParams) {
  const resolvedParams = isRef(params) ? params : ref(params || {})

  const { data, pending, error, refresh } = useWpApi<NormalizedProduct[]>(
    '/products',
    {
      api: 'wc',
      key: computed(() => `products-${JSON.stringify(resolvedParams.value)}`).value,
      params: resolvedParams.value as Record<string, string | number | boolean | undefined>,
    },
  )

  return {
    products: data,
    isLoading: pending,
    error,
    refresh,
  }
}

export function useProduct(slug: string) {
  const { data, pending, error } = useWpApi<NormalizedProduct>(
    `/products/${slug}`,
    {
      api: 'wc',
      key: `product-${slug}`,
    },
  )

  return {
    product: data,
    isLoading: pending,
    error,
  }
}

export function useProductCategories() {
  const { data, pending, error } = useWpApi<{ id: number; name: string; slug: string; count: number }[]>(
    '/products/categories',
    {
      api: 'wc',
      key: 'product-categories',
    },
  )

  return {
    categories: data,
    isLoading: pending,
    error,
  }
}

// Normalize raw WC product to our front-end shape
export function normalizeProduct(raw: Product): NormalizedProduct {
  const price = Number.parseFloat(raw.price) || 0
  const regularPrice = Number.parseFloat(raw.regular_price) || 0
  const salePrice = Number.parseFloat(raw.sale_price) || 0

  // Extract color attributes from variations
  const colorAttr = raw.attributes.find(a =>
    a.slug === 'pa_colour' || a.slug === 'pa_color' || a.name.toLowerCase() === 'colour' || a.name.toLowerCase() === 'color',
  )
  const sizeAttr = raw.attributes.find(a =>
    a.slug === 'pa_size' || a.name.toLowerCase() === 'size',
  )

  // Determine badge
  let badge: string | null = null
  if (raw.on_sale) badge = 'Sale'
  else if (isNewProduct(raw.date_created)) badge = 'New'

  // Stock label
  let stockLabel = 'In stock'
  if (raw.stock_status === 'outofstock') stockLabel = 'Out of stock'
  else if (raw.stock_quantity !== null && raw.stock_quantity <= 3) stockLabel = 'Low stock'

  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    price,
    compareAtPrice: raw.on_sale && regularPrice > salePrice ? regularPrice : null,
    onSale: raw.on_sale,
    isNew: isNewProduct(raw.date_created),
    category: raw.categories[0]?.name || '',
    categorySlug: raw.categories[0]?.slug || '',
    categoryId: raw.categories[0]?.id || null,
    image: raw.images[0]?.src || '',
    imageAlt: raw.images[0]?.alt || raw.name,
    images: raw.images.map(img => ({ src: img.src, alt: img.alt || raw.name })),
    badge,
    rating: Number.parseFloat(raw.average_rating) || 0,
    reviewCount: raw.rating_count,
    stockStatus: raw.stock_status,
    stockLabel,
    colors: colorAttr?.options.map(name => ({ name, hex: '' })) || [],
    sizes: sizeAttr?.options || [],
    description: raw.description,
    shortDescription: raw.short_description,
  }
}
