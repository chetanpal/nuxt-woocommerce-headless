export default defineEventHandler(async (event) => {
  const query = getQuery(event)

  const params: Record<string, string | number | boolean | undefined> = {}

  // Product-specific reviews
  if (query.product) params.product = String(query.product)

  // Pagination
  if (query.per_page) params.per_page = String(query.per_page)
  if (query.page) params.page = String(query.page)

  // Only approved reviews
  params.status = 'approved'

  try {
    const { data: reviews, total, totalPages } = await wcFetchRaw<RawReview[]>('products/reviews', params)

    return {
      reviews: (reviews || []).map(normalizeReview),
      total,
      totalPages,
    }
  }
  catch (error: unknown) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    const err = error as { message?: string }
    throw createError({
      statusCode: 502,
      statusMessage: err.message ?? 'Failed to fetch reviews',
    })
  }
})

interface RawReview {
  id: number
  date_created: string
  reviewer: string
  reviewer_email: string
  review: string
  rating: number
  verified: boolean
  product_id: number
}

interface NormalizedReview {
  id: number
  name: string
  date: string
  dateFormatted: string
  rating: number
  body: string
  verified: boolean
  productId: number
}

function normalizeReview(raw: RawReview): NormalizedReview {
  const date = new Date(raw.date_created)
  const dateFormatted = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })

  // Strip HTML from review text
  const body = (raw.review || '').replace(/<[^>]*>/g, '').trim()

  return {
    id: raw.id,
    name: raw.reviewer || 'Anonymous',
    date: raw.date_created,
    dateFormatted,
    rating: raw.rating,
    body,
    verified: raw.verified,
    productId: raw.product_id,
  }
}
