<script setup lang="ts">
import type { NormalizedProduct } from '~/types/product'

const route = useRoute()
const router = useRouter()

const currentCategory = computed(() => (route.query.category as string) || 'all')
const currentSort = computed(() => (route.query.sort as string) || 'default')
const currentPage = computed(() => Number(route.query.page) || 1)

const { public: { siteName } } = useRuntimeConfig()
useSeo({
  title: 'Shop All',
  description: `Explore the ${siteName} collection. Considered cuts, natural fibres, and quiet luxury.`,
})

// Fetch real categories from WooCommerce
const { data: wcCategories } = await useAsyncData('shop-categories', () =>
  $fetch<{ id: number; name: string; slug: string; count: number; image: string }[]>('/api/wc/categories', {
    params: { hide_empty: true, per_page: 50 },
    timeout: 10000,
  }).catch(() => []),
  { default: () => [] },
)

const categories = computed(() => {
  const cats = (wcCategories.value || [])
    .filter(c => c.slug !== 'uncategorized' && c.count > 0)
    .map(c => ({ id: c.id, name: c.name, slug: c.slug }))
  return [{ id: 0, name: 'All', slug: 'all' }, ...cats]
})

// Map sort option to WC API params
function getSortParams(sort: string) {
  switch (sort) {
    case 'newest': return { orderby: 'date', order: 'desc' }
    case 'price-asc': return { orderby: 'price', order: 'asc' }
    case 'price-desc': return { orderby: 'price', order: 'desc' }
    case 'popularity': return { orderby: 'popularity', order: 'desc' }
    default: return {}
  }
}

const sortOptions = [
  { label: 'Featured', value: 'default' },
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
]

// Fetch products — watch specific query params to re-fetch on filter/sort/page changes
// Using specific params instead of entire route.query prevents redundant refetches during hydration
const { data: shopData, pending } = await useAsyncData(
  () => `shop-products-${currentCategory.value}-${currentSort.value}-${currentPage.value}`,
  () => {
    const sortParams = getSortParams(currentSort.value)
    return $fetch<{ products: NormalizedProduct[]; total: number; totalPages: number }>('/api/wc/products', {
      params: {
        category: currentCategory.value !== 'all' ? currentCategory.value : undefined,
        page: currentPage.value,
        per_page: 12,
        ...sortParams,
      },
      timeout: 10000,
    }).catch(() => ({ products: [] as NormalizedProduct[], total: 0, totalPages: 1 }))
  },
  {
    default: () => ({ products: [], total: 0, totalPages: 1 }),
    watch: [currentCategory, currentSort, currentPage],
  },
)

const products = computed(() => shopData.value?.products || [])
const totalProducts = computed(() => shopData.value?.total || 0)
const totalPages = computed(() => shopData.value?.totalPages || 1)

function selectCategory(slug: string) {
  if (slug === 'all') {
    router.push('/shop')
  } else {
    router.push({ path: `/shop/${slug}`, query: { sort: route.query.sort as string | undefined } })
  }
}

function setSort(value: string) {
  router.push({ query: { ...route.query, sort: value === 'default' ? undefined : value, page: undefined } })
}

function changePage(page: number) {
  router.push({ query: { ...route.query, page: page > 1 ? page : undefined } })
}

const cart = useCartStore()
const ui = useUiStore()
const toast = useToast()

async function quickAdd(product: NormalizedProduct) {
  try {
    await cart.addItem(product.id)
    toast.success(`${product.name} added to bag`)
    ui.openCartDrawer()
  }
  catch {
    toast.error('Failed to add item')
  }
}

// Active category name for heading
const activeCategoryName = computed(() => {
  if (currentCategory.value === 'all') return 'All'
  return categories.value.find(c => c.slug === currentCategory.value)?.name || 'All'
})
</script>

<template>
  <main class="shop-page">
    <div class="shop-page__header">
      <div>
        <span class="shop-page__label">Collection</span>
        <h1 class="shop-page__title">{{ activeCategoryName }}</h1>
      </div>
      <div class="shop-page__controls">
        <span class="shop-page__count">{{ totalProducts }} items</span>
        <div class="sort-wrapper">
          <label class="sort-label" for="sort-select">Sort by</label>
          <select
            id="sort-select"
            class="sort-select"
            :value="currentSort"
            @change="setSort(($event.target as HTMLSelectElement).value)"
          >
            <option
              v-for="option in sortOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </select>
        </div>
      </div>
    </div>

    <ShopCategoryChips
      :categories="categories"
      :selected="currentCategory"
      @select="selectCategory"
    />

    <div class="shop-page__grid">
      <template v-if="pending">
        <UiSkeletonCard v-for="i in 8" :key="i" />
      </template>
      <template v-else-if="products?.length">
        <ProductCard
          v-for="product in products"
          :key="product.id"
          :product="product"
          @quick-add="quickAdd"
        />
      </template>
      <div v-else class="shop-page__empty">
        <p>No products found in this category.</p>
        <button class="shop-page__reset" @click="selectCategory('all')">View all products</button>
      </div>
    </div>

    <ShopPagination
      v-if="totalPages > 1"
      :current-page="currentPage"
      :total-pages="totalPages"
      @change-page="changePage"
    />
  </main>
</template>

<style scoped lang="scss">
.shop-page {
  max-width: var(--max-width);
  margin: 0 auto;
  padding: clamp(28px, 4vw, 52px) var(--gutter) clamp(48px, 6vw, 88px);

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 30px;
  }

  &__label {
    font-size: 11px;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--accent);
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(34px, 5vw, 66px);
    margin: 12px 0 0;
    letter-spacing: -0.01em;
  }

  &__controls {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  &__count {
    font-size: 12px;
    letter-spacing: 0.04em;
    color: var(--muted);
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: var(--grid-gap);
    margin-top: 34px;
  }

  &__empty {
    grid-column: 1 / -1;
    text-align: center;
    padding: 80px 0;
    color: var(--muted);
  }

  &__reset {
    background: var(--accent);
    color: var(--paper);
    border: none;
    padding: 14px 28px;
    font-family: var(--font-body);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    cursor: pointer;
    margin-top: 16px;
  }
}

.sort-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sort-label {
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
  white-space: nowrap;
}

.sort-select {
  appearance: none;
  background: var(--paper) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23111' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E") no-repeat right 14px center;
  border: 1px solid var(--line);
  color: var(--ink);
  font-family: var(--font-body);
  font-size: 13px;
  padding: 12px 40px 12px 14px;
  cursor: pointer;
  min-width: 180px;
  transition: border-color 0.2s ease;

  &:focus {
    outline: none;
    border-color: var(--ink);
  }

  &:hover {
    border-color: var(--ink);
  }
}
</style>
