// SEO composable — shared meta generation for products, posts, and pages.
// Generates OpenGraph, Twitter Card, canonical URLs, and JSON-LD structured data.

interface SeoParams {
  title: string
  description: string
  image?: string | null
  type?: 'website' | 'article' | 'product'
  url?: string
  publishedTime?: string
  modifiedTime?: string
  // Product-specific
  product?: {
    name: string
    price: number
    currency?: string
    availability: 'instock' | 'outofstock' | 'onbackorder'
    sku?: string
    rating?: number
    reviewCount?: number
    image?: string
    brand?: string
  }
  // Article-specific
  article?: {
    headline: string
    author: string
    datePublished: string
    dateModified?: string
    image?: string
    section?: string
  }
  // Breadcrumbs
  breadcrumbs?: { name: string; url: string }[]
}

export function useSeo(params: SeoParams) {
  const config = useRuntimeConfig()
  const route = useRoute()

  const siteName = config.public.siteName || 'My Store'
  const siteUrl = config.public.siteUrl || ''
  const fullUrl = params.url || `${siteUrl}${route.path}`

  useHead({
    title: params.title,
    link: [
      { rel: 'canonical', href: fullUrl },
    ],
  })

  useSeoMeta({
    title: params.title,
    description: params.description,
    ogTitle: params.title,
    ogDescription: params.description,
    ogType: params.type || 'website',
    ogUrl: fullUrl,
    ogImage: params.image || undefined,
    ogSiteName: siteName,
    twitterCard: 'summary_large_image',
    twitterTitle: params.title,
    twitterDescription: params.description,
    twitterImage: params.image || undefined,
  })

  // Article-specific meta
  if (params.type === 'article' && params.publishedTime) {
    useSeoMeta({
      articlePublishedTime: params.publishedTime,
      articleModifiedTime: params.modifiedTime || params.publishedTime,
    })
  }

  // JSON-LD structured data
  const schemas: Record<string, unknown>[] = []

  // WebSite schema (home page only)
  if ((params.type === 'website' || !params.type) && route.path === '/') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      'name': siteName,
      'url': siteUrl,
      'potentialAction': {
        '@type': 'SearchAction',
        'target': `${siteUrl}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    })
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      'name': siteName,
      'url': siteUrl,
      'logo': `${siteUrl}/logo.svg`,
    })
  }

  // Product schema
  if (params.product) {
    const p = params.product
    const availability: Record<string, string> = {
      instock: 'https://schema.org/InStock',
      outofstock: 'https://schema.org/OutOfStock',
      onbackorder: 'https://schema.org/BackOrder',
    }

    const productSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      'name': p.name,
      'url': fullUrl,
      'brand': { '@type': 'Brand', 'name': p.brand || siteName },
      'offers': {
        '@type': 'Offer',
        'price': p.price,
        'priceCurrency': p.currency || 'USD',
        'availability': availability[p.availability] || availability.instock,
        'url': fullUrl,
      },
    }

    if (p.image) productSchema.image = p.image
    if (p.sku) productSchema.sku = p.sku

    if (p.rating && p.reviewCount && p.reviewCount > 0) {
      productSchema.aggregateRating = {
        '@type': 'AggregateRating',
        'ratingValue': p.rating,
        'reviewCount': p.reviewCount,
      }
    }

    schemas.push(productSchema)
  }

  // Article/BlogPosting schema
  if (params.article) {
    const a = params.article
    const articleSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      'headline': a.headline,
      'datePublished': a.datePublished,
      'dateModified': a.dateModified || a.datePublished,
      'url': fullUrl,
      'author': {
        '@type': 'Person',
        'name': a.author,
      },
      'publisher': {
        '@type': 'Organization',
        'name': siteName,
        'url': siteUrl,
      },
    }

    if (a.image) articleSchema.image = a.image
    if (a.section) articleSchema.articleSection = a.section

    schemas.push(articleSchema)
  }

  // BreadcrumbList schema
  if (params.breadcrumbs?.length) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      'itemListElement': params.breadcrumbs.map((crumb, i) => ({
        '@type': 'ListItem',
        'position': i + 1,
        'name': crumb.name,
        'item': crumb.url.startsWith('http') ? crumb.url : `${siteUrl}${crumb.url}`,
      })),
    })
  }

  // Inject all schemas
  if (schemas.length) {
    useHead({
      script: schemas.map(schema => ({
        type: 'application/ld+json',
        innerHTML: JSON.stringify(schema),
      })),
    })
  }
}
