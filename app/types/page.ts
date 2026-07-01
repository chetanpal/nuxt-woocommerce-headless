// WordPress page type

import type { WpRendered, YoastSeo } from './post'

export interface WpPage {
  id: number
  slug: string
  title: WpRendered
  content: WpRendered
  excerpt: WpRendered
  date: string
  modified: string
  featured_media: number
  parent: number
  template: string
  acf?: Record<string, unknown>
  yoast_head_json?: YoastSeo
}
