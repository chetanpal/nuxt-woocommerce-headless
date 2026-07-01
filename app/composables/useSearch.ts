// Search composable — server-side product + content search via WP/WC API.

import type { NormalizedProduct } from '~/types/product'
import type { NormalizedPost } from '~/types/post'

interface SearchResults {
  products: NormalizedProduct[]
  posts: NormalizedPost[]
  totalProducts: number
  totalPosts: number
}

export function useSearch() {
  const query = ref('')
  const results = ref<SearchResults>({
    products: [],
    posts: [],
    totalProducts: 0,
    totalPosts: 0,
  })
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  let searchId = 0

  const hasResults = computed(() =>
    results.value.totalProducts > 0 || results.value.totalPosts > 0,
  )

  const totalResults = computed(() =>
    results.value.totalProducts + results.value.totalPosts,
  )

  async function search(term: string) {
    if (!term.trim()) {
      results.value = { products: [], posts: [], totalProducts: 0, totalPosts: 0 }
      return
    }

    query.value = term
    isLoading.value = true
    error.value = null

    // Track request ID to discard stale responses
    const currentId = ++searchId

    try {
      const data = await $fetch<SearchResults>('/api/search', {
        params: { q: term },
      })
      // Only apply results if this is still the latest request
      if (currentId === searchId) {
        results.value = data
      }
    }
    catch (err) {
      if (currentId === searchId) {
        error.value = 'Search failed'
        console.error('[search] error:', err)
      }
    }
    finally {
      if (currentId === searchId) {
        isLoading.value = false
      }
    }
  }

  function clear() {
    query.value = ''
    results.value = { products: [], posts: [], totalProducts: 0, totalPosts: 0 }
    error.value = null
  }

  return {
    query,
    results,
    isLoading,
    error,
    hasResults,
    totalResults,
    search,
    clear,
  }
}
