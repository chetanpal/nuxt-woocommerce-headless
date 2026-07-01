export default defineCachedEventHandler(async (event) => {
  const query = getQuery(event)
  const q = (query.q as string || '').trim()

  if (!q) {
    return { products: [], posts: [], totalProducts: 0, totalPosts: 0 }
  }

  const [productsResult, postsResult] = await Promise.all([
    wcFetch('products', { search: q, per_page: 12, status: 'publish' }).catch(() => []),
    wpFetch('posts', { search: q, per_page: 6, _embed: 'true' }).catch(() => []),
  ])

  const products = normalizeProducts((productsResult || []) as Parameters<typeof normalizeProducts>[0])
  const posts = normalizePosts((postsResult || []) as Parameters<typeof normalizePosts>[0])

  return {
    products,
    posts,
    totalProducts: products.length,
    totalPosts: posts.length,
  }
}, {
  maxAge: 60,
  getKey: (event) => {
    const q = getQuery(event).q || ''
    return `search:${q}`
  },
})
