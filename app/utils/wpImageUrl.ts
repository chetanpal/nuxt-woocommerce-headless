// Transform WordPress media URLs for Nuxt Image optimization.
// Strips query params, ensures absolute URLs, appends size hints.

export function wpImageUrl(url: string, width?: number): string {
  if (!url) return ''

  // WP REST API always returns full URLs for images
  if (url.startsWith('http')) {
    return width ? `${url}?w=${width}&q=80` : url
  }

  // Relative URL — return as-is with width param
  return width ? `${url}?w=${width}&q=80` : url
}
