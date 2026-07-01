// Normalize raw WordPress post data into the NormalizedPost shape
// expected by front-end components.

interface RawWpPost {
  id: number
  slug: string
  title: { rendered: string }
  content: { rendered: string }
  excerpt: { rendered: string }
  date: string
  modified: string
  featured_media: number
  categories: number[]
  tags: number[]
  author: number
  _embedded?: {
    'wp:featuredmedia'?: Array<{
      source_url: string
      alt_text: string
      media_details?: {
        sizes?: Record<string, { source_url: string }>
      }
    }>
    'wp:term'?: Array<Array<{
      id: number
      name: string
      slug: string
      taxonomy: string
    }>>
    author?: Array<{
      name: string
      avatar_urls?: Record<string, string>
    }>
  }
  yoast_head_json?: {
    title?: string
    description?: string
    og_image?: Array<{ url: string }>
  }
  [key: string]: unknown
}

interface NormalizedPost {
  id: number
  slug: string
  title: string
  content: string
  excerpt: string
  date: string
  dateFormatted: string
  modified: string
  featuredImage: { src: string; alt: string } | null
  category: { name: string; slug: string } | null
  categories: { name: string; slug: string }[]
  tags: { name: string; slug: string }[]
  author: string
  authorAvatar: string
  seo: {
    title: string
    description: string
    ogImage: string | null
  }
  readingTime: number
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').trim()
}

function calculateReadingTime(content: string): number {
  const text = stripHtml(content)
  const wordCount = text.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(wordCount / 200))
}

export function normalizePost(raw: RawWpPost): NormalizedPost {
  // Extract featured image from _embedded
  const media = raw._embedded?.['wp:featuredmedia']?.[0]
  const featuredImage = media?.source_url
    ? { src: media.source_url, alt: media.alt_text || stripHtml(raw.title?.rendered || '') }
    : null

  // Extract categories and tags from _embedded terms
  const terms = raw._embedded?.['wp:term'] || []
  const categories: { name: string; slug: string }[] = []
  const tags: { name: string; slug: string }[] = []

  for (const termGroup of terms) {
    for (const term of termGroup) {
      if (term.taxonomy === 'category') {
        categories.push({ name: term.name, slug: term.slug })
      }
      else if (term.taxonomy === 'post_tag') {
        tags.push({ name: term.name, slug: term.slug })
      }
    }
  }

  // Extract author from _embedded
  const authorData = raw._embedded?.author?.[0]
  const author = authorData?.name || ''
  const authorAvatar = authorData?.avatar_urls?.['96'] || authorData?.avatar_urls?.['48'] || ''

  // Format date
  const date = new Date(raw.date)
  const dateFormatted = date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  // Extract excerpt — strip HTML and trailing "Read more" links
  const excerptText = stripHtml(raw.excerpt?.rendered || '')
    .replace(/\[…\]|\[&hellip;\]|Read more|Continue reading/gi, '')
    .trim()

  // SEO from Yoast
  const seo = {
    title: raw.yoast_head_json?.title || stripHtml(raw.title?.rendered || ''),
    description: raw.yoast_head_json?.description || excerptText.slice(0, 160),
    ogImage: raw.yoast_head_json?.og_image?.[0]?.url || featuredImage?.src || null,
  }

  return {
    id: raw.id,
    slug: raw.slug,
    title: stripHtml(raw.title?.rendered || ''),
    content: raw.content?.rendered || '',
    excerpt: excerptText,
    date: raw.date,
    dateFormatted,
    modified: raw.modified,
    featuredImage,
    category: categories[0] || null,
    categories,
    tags,
    author,
    authorAvatar,
    seo,
    readingTime: calculateReadingTime(raw.content?.rendered || ''),
  }
}

export function normalizePosts(rawPosts: RawWpPost[]): NormalizedPost[] {
  return rawPosts.map(normalizePost)
}
