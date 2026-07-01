// Truncate text to a character limit with ellipsis.
// Respects word boundaries — won't cut mid-word.

export function truncateText(text: string, maxLength: number = 160): string {
  if (text.length <= maxLength) return text

  const truncated = text.slice(0, maxLength)
  const lastSpace = truncated.lastIndexOf(' ')

  return (lastSpace > 0 ? truncated.slice(0, lastSpace) : truncated) + '...'
}
