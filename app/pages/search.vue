<script setup lang="ts">
import type { NormalizedProduct } from '~/types/product'

const { public: { siteName } } = useRuntimeConfig()
useSeo({
  title: 'Search',
  description: `Search the ${siteName} collection.`,
})

const { query, results, isLoading, totalResults, search, clear } = useSearch()

const inputRef = ref<HTMLInputElement>()
const popularTerms = ['Coat', 'Knit', 'Dress', 'Tote']

function handleInput(e: Event) {
  const value = (e.target as HTMLInputElement).value
  query.value = value
  search(value)
}

function searchTerm(term: string) {
  query.value = term
  search(term)
}

const cart = useCartStore()
const toast = useToast()

async function quickAdd(product: NormalizedProduct) {
  try {
    await cart.addItem(product.id)
    toast.success(`${product.name} added to bag`)
  }
  catch {
    toast.error('Failed to add item')
  }
}

onMounted(() => {
  inputRef.value?.focus()
})
</script>

<template>
  <main class="search-page">
    <!-- Search input -->
    <div class="search-page__input-wrap">
      <div class="search-page__input-row">
        <span class="search-page__icon">&#x2315;</span>
        <input
          ref="inputRef"
          :value="query"
          placeholder="Search the collection"
          class="search-page__input"
          @input="handleInput"
        >
        <button v-if="query" class="search-page__clear" aria-label="Clear search" @click="clear">
          &times;
        </button>
      </div>

      <!-- Popular terms -->
      <div class="search-page__popular">
        <span class="search-page__popular-label">Popular</span>
        <button
          v-for="term in popularTerms"
          :key="term"
          class="search-page__popular-term"
          @click="searchTerm(term)"
        >
          {{ term }}
        </button>
      </div>
    </div>

    <!-- Results count -->
    <div v-if="query" class="search-page__count">
      {{ totalResults }} result{{ totalResults !== 1 ? 's' : '' }}
    </div>

    <!-- Loading -->
    <div v-if="isLoading" class="search-page__grid">
      <UiSkeletonCard v-for="i in 4" :key="i" />
    </div>

    <template v-else-if="query">
      <!-- Product results -->
      <section v-if="results.products.length" class="search-page__section">
        <h2 v-if="results.posts.length" class="search-page__section-title">Products</h2>
        <div class="search-page__grid">
          <ProductCard
            v-for="product in results.products"
            :key="product.id"
            :product="product"
            @quick-add="quickAdd"
          />
        </div>
      </section>

      <!-- Blog results -->
      <section v-if="results.posts.length" class="search-page__section">
        <h2 class="search-page__section-title">Articles</h2>
        <div class="search-page__blog-grid">
          <BlogCard
            v-for="post in results.posts"
            :key="post.id"
            :post="post"
          />
        </div>
      </section>

      <!-- No results -->
      <div v-if="!results.products.length && !results.posts.length" class="search-page__empty">
        <p>No results found for "{{ query }}"</p>
        <p class="search-page__suggestion">Try different keywords or browse our collection.</p>
      </div>
    </template>
  </main>
</template>

<style scoped lang="scss">
.search-page {
  max-width: var(--max-width);
  margin: 0 auto;
  padding: clamp(28px, 4vw, 56px) var(--gutter) clamp(48px, 6vw, 88px);

  &__input-wrap {
    max-width: 820px;
    margin: 0 auto clamp(28px, 4vw, 44px);
  }

  &__input-row {
    display: flex;
    align-items: center;
    gap: 14px;
    border-bottom: 1.5px solid var(--ink);
    padding-bottom: 16px;
  }

  &__icon {
    font-size: 24px;
    color: var(--muted);
  }

  &__input {
    flex: 1;
    border: none;
    background: none;
    font-family: var(--font-display);
    font-size: clamp(24px, 3.4vw, 40px);
    color: var(--ink);
    outline: none;
  }

  &__clear {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 20px;
    color: var(--muted);
  }

  &__popular {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    margin-top: 18px;
    align-items: center;
  }

  &__popular-label {
    font-size: 11px;
    color: var(--muted);
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  &__popular-term {
    cursor: pointer;
    font-family: var(--font-body);
    font-size: 11px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    border: 1px solid var(--line);
    padding: 7px 12px;
    background: none;
    color: var(--ink);

    &:hover {
      border-color: var(--ink);
    }
  }

  &__count {
    font-size: 12px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--muted);
    margin-bottom: 26px;
  }

  &__section {
    margin-bottom: clamp(36px, 5vw, 60px);
  }

  &__section-title {
    font-family: var(--font-display);
    font-size: 22px;
    font-weight: 500;
    margin: 0 0 24px;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: var(--grid-gap);
  }

  &__blog-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: clamp(24px, 3vw, 40px);
  }

  &__empty {
    text-align: center;
    padding: 60px 0;
    color: var(--muted);
  }

  &__suggestion {
    font-size: 14px;
    margin-top: 8px;
  }
}
</style>
