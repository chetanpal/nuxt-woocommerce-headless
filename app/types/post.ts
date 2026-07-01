// Blog post types — maps to WordPress REST API v2 responses

export interface WpRendered {
  rendered: string
}

export interface WpCategory {
  id: number
  name: string
  slug: string
  count: number
  description: string
}

export interface WpTag {
  id: number
  name: string
  slug: string
  count: number
}

export interface WpAuthor {
  id: number
  name: string
  slug: string
  description: string
  avatar_urls: Record<string, string>
}

export interface WpMediaDetails {
  width: number
  height: number
  sizes: Record<string, { source_url: string; width: number; height: number }>
}

export interface WpMedia {
  id: number
  source_url: string
  alt_text: string
  media_details: WpMediaDetails
}

export interface YoastSeo {
  title: string
  description: string
  og_title: string
  og_description: string
  og_image: { url: string; width: number; height: number }[]
}

export interface BlogPost {
  id: number
  slug: string
  title: WpRendered
  content: WpRendered
  excerpt: WpRendered
  date: string
  modified: string
  featured_media: number
  categories: number[]
  tags: number[]
  author: number
  acf?: Record<string, unknown>
  yoast_head_json?: YoastSeo
}

// Normalized blog post for front-end use
export interface NormalizedPost {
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

export interface PostsQueryParams {
  page?: number
  per_page?: number
  categories?: number
  tags?: number
  search?: string
  orderby?: 'date' | 'title' | 'relevance'
  order?: 'asc' | 'desc'
}
