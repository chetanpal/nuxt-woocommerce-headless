// Custom Post Type types — Editorials, Lookbooks, Campaigns, Stores

import type { WpRendered, YoastSeo } from './post'

export interface CustomPostType {
  id: number
  slug: string
  title: WpRendered
  content: WpRendered
  excerpt: WpRendered
  date: string
  modified: string
  featured_media: number
  acf?: Record<string, unknown>
  yoast_head_json?: YoastSeo
}

export interface Editorial extends CustomPostType {
  acf?: {
    hero_image?: string
    subtitle?: string
    featured_products?: number[]
  }
}

export interface Lookbook extends CustomPostType {
  acf?: {
    season?: string
    gallery?: { url: string; alt: string }[]
    featured_products?: number[]
  }
}

export interface Campaign extends CustomPostType {
  acf?: {
    hero_image?: string
    cta_text?: string
    cta_link?: string
    announcement_text?: string
    start_date?: string
    end_date?: string
  }
}

export interface StoreLocation extends CustomPostType {
  acf?: {
    address?: string
    city?: string
    country?: string
    phone?: string
    email?: string
    hours?: string
    latitude?: number
    longitude?: number
    image?: string
  }
}
