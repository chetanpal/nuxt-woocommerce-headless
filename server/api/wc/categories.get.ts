interface RawWcCategory {
  id: number
  name: string
  slug: string
  count: number
  image: { id: number; src: string; alt: string } | null
  parent: number
  description: string
  [key: string]: unknown
}

export default defineCachedEventHandler(async (event) => {
  const query = getQuery(event)

  try {
    const raw = await wcFetch<RawWcCategory[]>('products/categories', {
      per_page: query.per_page as string | undefined,
      hide_empty: query.hide_empty as string | undefined,
      orderby: query.orderby as string | undefined,
    })

    return (raw || []).map(cat => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      count: cat.count,
      image: cat.image?.src || '',
      imageAlt: cat.image?.alt || cat.name,
      parent: cat.parent,
      description: cat.description || '',
    }))
  }
  catch (error: unknown) {
    const err = error as { statusCode?: number; message?: string }
    throw createError({
      statusCode: err.statusCode ?? 502,
      statusMessage: err.message ?? 'Failed to fetch categories',
    })
  }
}, {
  maxAge: 600, // 10 minutes — categories change rarely
  getKey: (event) => {
    const q = getQuery(event)
    return `categories:${JSON.stringify(q)}`
  },
})
