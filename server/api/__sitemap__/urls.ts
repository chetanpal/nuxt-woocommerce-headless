// Generate sitemap URLs for all products, posts, categories, and static pages
// Paginates through all WC products (API max per_page is 100)
async function fetchAllProducts(): Promise<Array<{ slug: string; date_modified: string }>> {
  const all: Array<{ slug: string; date_modified: string }> = []
  let page = 1

  while (true) {
    try {
      const { data, totalPages } = await wcFetchRaw<Array<{ slug: string; date_modified: string }>>('products', {
        per_page: 100,
        status: 'publish',
        page,
      })
      all.push(...(data || []))
      if (page >= totalPages) break
      page++
    }
    catch {
      break
    }
  }

  return all
}

export default defineEventHandler(async () => {
  const [products, posts, categories, pages] = await Promise.all([
    fetchAllProducts(),

    wpFetch<Array<{ slug: string; modified: string }>>('posts', {
      per_page: 100,
    }).catch(() => []),

    wcFetch<Array<{ slug: string; count: number }>>('products/categories', {
      per_page: 100,
      hide_empty: true,
    }).catch(() => []),

    wpFetch<Array<{ slug: string; modified: string }>>('pages', {
      per_page: 100,
    }).catch(() => []),
  ])

  const urls = [
    // Product pages
    ...products.map(p => ({
      loc: `/product/${p.slug}`,
      lastmod: p.date_modified,
    })),

    // Blog posts
    ...posts.map(p => ({
      loc: `/blog/${p.slug}`,
      lastmod: p.modified,
    })),

    // Product category pages
    ...categories
      .filter(c => c.slug !== 'uncategorized' && c.count > 0)
      .map(c => ({
        loc: `/shop/${c.slug}`,
      })),

    // WordPress pages (About, Sustainability, etc.)
    ...pages
      .filter(p => !['home', 'shop', 'cart', 'checkout', 'my-account'].includes(p.slug))
      .map(p => ({
        loc: `/${p.slug}`,
        lastmod: p.modified,
      })),

    // Static routes
    { loc: '/' },
    { loc: '/shop' },
    { loc: '/blog' },
  ]

  return urls
})
