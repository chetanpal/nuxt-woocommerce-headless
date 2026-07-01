export default defineCachedEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')

  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Product slug is required' })
  }

  try {
    const products = await wcFetch<Record<string, unknown>[]>('products', { slug })

    if (!products || products.length === 0) {
      throw createError({ statusCode: 404, statusMessage: `Product not found: ${slug}` })
    }

    const raw = products[0] as Record<string, unknown>

    // For variable products, fetch all variations
    if (raw.type === 'variable' && Array.isArray(raw.variations) && raw.variations.length > 0) {
      const variations = await wcFetch<Record<string, unknown>[]>(
        `products/${raw.id}/variations`,
        { per_page: 100 },
      )
      ;(raw as Record<string, unknown>)._variations = variations || []
    }

    // For grouped products, fetch all child products
    if (raw.type === 'grouped' && Array.isArray(raw.grouped_products) && raw.grouped_products.length > 0) {
      const childIds = (raw.grouped_products as number[]).join(',')
      const children = await wcFetch<Record<string, unknown>[]>('products', {
        include: childIds,
        per_page: 100,
      })
      ;(raw as Record<string, unknown>)._groupedChildren = children || []
    }

    return normalizeProduct(raw as Parameters<typeof normalizeProduct>[0])
  }
  catch (error: unknown) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    const err = error as { message?: string }
    throw createError({
      statusCode: 502,
      statusMessage: err.message ?? 'Failed to fetch product',
    })
  }
}, {
  maxAge: 300, // 5 minutes
  getKey: (event) => {
    return `product:${getRouterParam(event, 'slug')}`
  },
})
