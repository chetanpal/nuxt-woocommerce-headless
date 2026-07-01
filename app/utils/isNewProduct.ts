// Check if a product is "new" based on its creation date.
// Threshold is configurable — default 30 days.

const NEW_THRESHOLD_DAYS = 30

export function isNewProduct(dateCreated: string, thresholdDays: number = NEW_THRESHOLD_DAYS): boolean {
  const created = new Date(dateCreated)
  const now = new Date()
  const diffMs = now.getTime() - created.getTime()
  const diffDays = diffMs / (1000 * 60 * 60 * 24)
  return diffDays <= thresholdDays
}
