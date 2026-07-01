<script setup lang="ts">
import type { NormalizedProduct } from '~/types/product'
import { hero as heroConfig, editorial as editorialConfig, valueProps as valuePropsConfig } from '~/config/site'

const { public: { siteName } } = useRuntimeConfig()

useSeo({
  title: `${siteName} — Quiet Luxury, Made to Last`,
  description: heroConfig.description,
  type: 'website',
})

// Fetch real categories for tiles
interface WcCategory {
  id: number
  name: string
  slug: string
  count: number
  image: string
  imageAlt: string
}

// Fetch all home data in parallel (new arrivals, featured, categories)
const [{ data: newArrivals }, { data: featured }, { data: wcCats }] = await Promise.all([
  useAsyncData('home-new-arrivals', () =>
    $fetch<{ products: NormalizedProduct[] }>('/api/wc/products', {
      params: { orderby: 'date', per_page: 4 },
      timeout: 10000,
    }).then(r => r.products).catch(() => [] as NormalizedProduct[]),
    { default: () => [] },
  ),
  useAsyncData('home-featured', () =>
    $fetch<{ products: NormalizedProduct[] }>('/api/wc/products', {
      params: { featured: true, per_page: 4 },
      timeout: 10000,
    }).then(r => r.products).catch(() => [] as NormalizedProduct[]),
    { default: () => [] },
  ),
  useAsyncData('home-categories', () =>
    $fetch<WcCategory[]>('/api/wc/categories', {
      params: { hide_empty: true, per_page: 50 },
      timeout: 10000,
    }).catch(() => []),
    { default: () => [] },
  ),
])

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

const categoryTiles = computed(() => {
  const cats = (wcCats.value || [])
    .filter(c => c.slug !== 'uncategorized' && c.count > 0)
    .slice(0, 4)
  return cats.map((c, i) => ({
    name: c.name,
    number: `N° 0${i + 1}`,
    to: `/shop/${c.slug}`,
    image: c.image || '',
  }))
})

const valueProps = valuePropsConfig
</script>

<template>
  <main>
    <HomeHeroBanner
      :image="heroConfig.image"
      :title="heroConfig.title"
      :subtitle="heroConfig.subtitle"
      :description="heroConfig.description"
      :cta-label="heroConfig.ctaLabel"
      :cta-link="heroConfig.ctaLink"
    />

    <HomeNewArrivals>
      <template v-if="newArrivals?.length">
        <ProductCard
          v-for="product in newArrivals"
          :key="product.id"
          :product="product"
          @quick-add="quickAdd"
        />
      </template>
      <template v-else>
        <UiSkeletonCard v-for="i in 4" :key="i" />
      </template>
    </HomeNewArrivals>

    <LazyHomeCategoryTiles :categories="categoryTiles" />

    <LazyHomeBrandStatement />

    <LazyHomeEditorialFeature
      :image="editorialConfig.image"
      :image-alt="editorialConfig.imageAlt"
      :label="editorialConfig.label"
      :heading="editorialConfig.heading"
      :body="editorialConfig.body"
      :cta-link="editorialConfig.ctaLink"
      :cta-label="editorialConfig.ctaLabel"
      :stats="editorialConfig.stats"
    />

    <LazyHomeBackInStock>
      <template v-if="featured?.length">
        <ProductCard
          v-for="product in featured"
          :key="product.id"
          :product="product"
          @quick-add="quickAdd"
        />
      </template>
      <template v-else>
        <UiSkeletonCard v-for="i in 4" :key="i" />
      </template>
    </LazyHomeBackInStock>

    <LazyHomeValueProps :items="valueProps" />

    <LazyHomeNewsletter />
  </main>
</template>
