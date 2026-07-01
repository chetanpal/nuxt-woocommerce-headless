<script setup lang="ts">
interface Review {
  id?: number
  name: string
  date: string
  dateFormatted?: string
  rating: number
  body: string
  verified?: boolean
}

const props = defineProps<{
  reviews: Review[]
  averageRating: number
  reviewCount?: number
}>()

function stars(rating: number): string[] {
  return Array.from({ length: 5 }, (_, i) => (i < Math.round(rating) ? 'filled' : 'empty'))
}

function formatDate(review: Review): string {
  if (review.dateFormatted) return review.dateFormatted
  if (!review.date) return ''
  const d = new Date(review.date)
  if (isNaN(d.getTime())) return review.date
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}
</script>

<template>
  <section class="reviews">
    <header class="reviews__header">
      <h2 class="reviews__title">Customer Reviews</h2>
      <div class="reviews__average">
        <span class="reviews__stars" :aria-label="`Average rating: ${averageRating} out of 5`">
          <svg
            v-for="(type, i) in stars(averageRating)"
            :key="i"
            class="reviews__star"
            :class="`reviews__star--${type}`"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M8 1.5l1.85 3.75 4.15.6-3 2.92.71 4.13L8 10.77l-3.72 1.96.71-4.13L2 5.85l4.15-.6L8 1.5z"
              :fill="type === 'filled' ? 'var(--accent)' : 'none'"
              :stroke="type === 'filled' ? 'var(--accent)' : 'var(--muted)'"
              stroke-width="1"
            />
          </svg>
        </span>
        <span class="reviews__average-score">{{ averageRating.toFixed(1) }}</span>
        <span v-if="reviewCount" class="reviews__count">({{ reviewCount }})</span>
      </div>
    </header>

    <ul v-if="reviews.length" class="reviews__grid">
      <li
        v-for="(review, index) in reviews"
        :key="review.id ?? index"
        class="reviews__card"
      >
        <div class="reviews__card-stars" :aria-label="`Rating: ${review.rating} out of 5`">
          <svg
            v-for="(type, i) in stars(review.rating)"
            :key="i"
            class="reviews__star"
            :class="`reviews__star--${type}`"
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M8 1.5l1.85 3.75 4.15.6-3 2.92.71 4.13L8 10.77l-3.72 1.96.71-4.13L2 5.85l4.15-.6L8 1.5z"
              :fill="type === 'filled' ? 'var(--accent)' : 'none'"
              :stroke="type === 'filled' ? 'var(--accent)' : 'var(--muted)'"
              stroke-width="1"
            />
          </svg>
        </div>

        <p class="reviews__body">{{ review.body }}</p>

        <footer class="reviews__card-footer">
          <span class="reviews__author">
            {{ review.name }}
            <span v-if="review.verified" class="reviews__verified" title="Verified purchase">✓</span>
          </span>
          <time class="reviews__date" :datetime="review.date">{{ formatDate(review) }}</time>
        </footer>
      </li>
    </ul>

    <p v-else class="reviews__empty">
      No reviews yet. Be the first to share your thoughts.
    </p>
  </section>
</template>

<style scoped lang="scss">
.reviews {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.reviews__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.reviews__title {
  font-family: var(--font-display);
  font-size: clamp(22px, 3vw, 32px);
  font-weight: 400;
  color: var(--ink);
  margin: 0;
}

.reviews__average {
  display: flex;
  align-items: center;
  gap: 8px;
}

.reviews__stars {
  display: flex;
  gap: 2px;
}

.reviews__average-score {
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 600;
  color: var(--ink);
}

.reviews__count {
  font-family: var(--font-body);
  font-size: 13px;
  color: var(--muted);
}

.reviews__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.reviews__card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  border: 1px solid var(--line);
  padding: 26px;
  background: var(--card);
}

.reviews__card-stars {
  display: flex;
  gap: 2px;
}

.reviews__body {
  font-family: var(--font-body);
  font-size: 14px;
  line-height: 1.65;
  color: var(--ink);
  margin: 0;
  flex: 1;
}

.reviews__card-footer {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
  margin-top: auto;
  padding-top: 14px;
  border-top: 1px solid var(--line);
}

.reviews__author {
  font-family: var(--font-body);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
}

.reviews__verified {
  color: var(--accent);
  font-size: 12px;
  margin-left: 4px;
}

.reviews__date {
  font-family: var(--font-body);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
}

.reviews__empty {
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--muted);
  text-align: center;
  padding: 40px 0;
  margin: 0;
}
</style>
