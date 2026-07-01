<script setup lang="ts">
import type { NormalizedProduct, NormalizedVariation } from '~/types/product'

const { public: { siteName } } = useRuntimeConfig()
const route = useRoute()
const slug = route.params.slug as string

const { data: product, pending } = await useAsyncData(
  `product-${slug}`,
  () => $fetch<NormalizedProduct>(`/api/wc/products/${slug}`, { timeout: 10000 })
    .catch(() => null),
)

// Strip HTML tags for plain text (SEO meta)
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').trim()
}

// SEO — must run synchronously at top level for SSR (not inside watchEffect)
if (product.value) {
  const desc = product.value.shortDescription
    ? stripHtml(product.value.shortDescription)
    : `Shop ${product.value.name} at ${siteName}.`
  useSeo({
    title: product.value.name,
    description: desc,
    image: product.value.image,
    type: 'product',
    product: {
      name: product.value.name,
      price: product.value.price,
      availability: product.value.stockStatus as 'instock' | 'outofstock' | 'onbackorder',
      sku: product.value.sku || undefined,
      rating: product.value.rating || undefined,
      reviewCount: product.value.reviewCount || undefined,
      image: product.value.image || undefined,
    },
    breadcrumbs: [
      { name: 'Home', url: '/' },
      { name: 'Shop', url: '/shop' },
      ...(product.value.category ? [{ name: product.value.category, url: `/shop/${product.value.categorySlug}` }] : []),
      { name: product.value.name, url: `/product/${product.value.slug}` },
    ],
  })
}

// Product type helpers
const isVariable = computed(() => product.value?.type === 'variable')
const isExternal = computed(() => product.value?.type === 'external')
const isGrouped = computed(() => product.value?.type === 'grouped')
const hasAttributes = computed(() => (product.value?.attributes?.length ?? 0) > 0)
const hasGroupedChildren = computed(() => (product.value?.groupedChildren?.length ?? 0) > 0)

// --- Variation selection state ---
// Initialize selected to empty so user must choose
const selected = ref<Record<string, string>>({})

// Initialize with no selection so the price range shows initially.
// User must choose each attribute before adding to cart.
watch(() => product.value, (p) => {
  if (!p?.attributes?.length) return
  const initial: Record<string, string> = {}
  for (const attr of p.attributes) {
    initial[attr.name] = ''
  }
  selected.value = initial
}, { immediate: true })

function selectAttribute(attrName: string, value: string) {
  selected.value = { ...selected.value, [attrName]: value }
}

// Find the variation matching current selections
const matchedVariation = computed<NormalizedVariation | null>(() => {
  if (!isVariable.value || !product.value?.variations?.length) return null

  return product.value.variations.find((v) => {
    for (const attr of product.value!.attributes) {
      const selectedVal = selected.value[attr.name]
      if (!selectedVal) return false
      // WC variation attribute: "" means "any" — matches all
      if (v.attributes[attr.name] !== '' && v.attributes[attr.name] !== selectedVal) return false
    }
    return true
  }) || null
})

// Are all required attributes selected?
const allAttributesSelected = computed(() => {
  if (!product.value?.attributes?.length) return true
  return product.value.attributes.every(a => !!selected.value[a.name])
})

// --- Display price ---
const displayPrice = computed(() => {
  if (matchedVariation.value) return matchedVariation.value.price
  return product.value?.price || 0
})

const displayPriceMax = computed(() => {
  // Only show range when no variation is matched
  if (matchedVariation.value) return null
  return product.value?.priceMax || null
})

const displayCompareAt = computed(() => {
  if (matchedVariation.value) return matchedVariation.value.compareAtPrice
  return product.value?.compareAtPrice || null
})

const displayOnSale = computed(() => {
  if (matchedVariation.value) return matchedVariation.value.onSale
  return product.value?.onSale || false
})

// --- Stock per variation ---
const displayStockStatus = computed(() => {
  if (matchedVariation.value) return matchedVariation.value.stockStatus
  return product.value?.stockStatus || 'instock'
})

const displayStockLabel = computed(() => {
  const status = displayStockStatus.value
  if (status === 'outofstock') return 'Out of stock'
  if (matchedVariation.value?.stockQuantity !== null && matchedVariation.value?.stockQuantity !== undefined) {
    if (matchedVariation.value.stockQuantity <= 3) return `Low stock — ${matchedVariation.value.stockQuantity} left`
  }
  if (status === 'onbackorder') return 'Available on backorder'
  return 'In stock'
})

const isOutOfStock = computed(() => displayStockStatus.value === 'outofstock')

// --- Gallery images — swap to variation image when selected ---
const galleryImages = computed(() => {
  const baseImages = product.value?.images?.length
    ? product.value.images
    : product.value?.image
      ? [{ src: product.value.image, alt: product.value.imageAlt || product.value.name }]
      : [{ src: '', alt: product.value?.name || 'Product' }]

  // If a matched variation has its own image, put it first
  const varImage = matchedVariation.value?.image
  if (varImage?.src) {
    const filtered = baseImages.filter(img => img.src !== varImage.src)
    return [varImage, ...filtered]
  }

  return baseImages
})

// --- Badge ---
const displayBadge = computed(() => {
  // Grouped products show sale/new on individual children, not the parent
  if (isGrouped.value) return product.value?.isNew ? 'New' : null
  if (displayOnSale.value) return 'Sale'
  if (product.value?.isNew) return 'New'
  return null
})

const quantity = ref(1)

// --- Reviews type ---
interface Review {
  id: number
  name: string
  date: string
  dateFormatted: string
  rating: number
  body: string
  verified: boolean
  productId: number
}

// --- Related products + Reviews — fetch in parallel (both depend on product, not each other) ---
const [{ data: related }, { data: reviewsData }] = await Promise.all([
  useAsyncData(
    `related-${slug}`,
    async () => {
      const params: Record<string, string | number> = { per_page: 4 }
      if (product.value?.categoryId) params.category = product.value.categoryId
      if (product.value?.id) params.exclude = product.value.id

      const res = await $fetch<{ products: NormalizedProduct[] }>('/api/wc/products', {
        params,
        timeout: 10000,
      }).catch(() => ({ products: [] as NormalizedProduct[] }))
      return res.products
    },
    { default: () => [] },
  ),
  useAsyncData(
    `reviews-${slug}`,
    () => {
      if (!product.value?.id) return Promise.resolve({ reviews: [] as Review[], total: 0, totalPages: 1 })
      return $fetch<{ reviews: Review[]; total: number; totalPages: number }>('/api/wc/reviews', {
        params: { product: product.value.id, per_page: 10 },
        timeout: 10000,
      }).catch(() => ({ reviews: [] as Review[], total: 0, totalPages: 1 }))
    },
    { default: () => ({ reviews: [], total: 0, totalPages: 1 }) },
  ),
])

const reviews = computed(() => reviewsData.value?.reviews || [])

// --- Grouped product quantities ---
const groupedQuantities = ref<Record<number, number>>({})

const cart = useCartStore()
const toast = useToast()
const wishlist = useWishlistStore()

async function addGroupedToBag() {
  const entries = Object.entries(groupedQuantities.value)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => ({ id: Number(id), qty }))

  if (entries.length === 0) return

  try {
    for (const { id, qty } of entries) {
      await cart.addItem(id, qty)
    }
    const count = entries.reduce((sum, e) => sum + e.qty, 0)
    toast.success(`${count} item${count > 1 ? 's' : ''} added to bag`)
    groupedQuantities.value = {}
    const ui = useUiStore()
    ui.openCartDrawer()
  }
  catch {
    toast.error('Failed to add items')
  }
}

async function addToBag() {
  if (!product.value) return

  // For variable products, require all attributes selected
  if (isVariable.value && !allAttributesSelected.value) {
    toast.error('Please select all options')
    return
  }

  try {
    // Build variation array from selected attributes
    const variation: { attribute: string; value: string }[] = []
    for (const attr of product.value.attributes) {
      const val = selected.value[attr.name]
      if (val) {
        variation.push({ attribute: attr.slug, value: val })
      }
    }

    await cart.addItem(product.value.id, quantity.value, variation.length ? variation : undefined)
    toast.success(`${product.value.name} added to bag`)
    const ui = useUiStore()
    ui.openCartDrawer()
  }
  catch {
    toast.error('Failed to add item')
  }
}

function toggleWishlist() {
  if (!product.value) return
  wishlist.toggle(product.value.id)
}

const isWishlisted = computed(() => product.value ? wishlist.isWishlisted(product.value.id) : false)

const breadcrumbs = computed(() => {
  const items: { label: string; to?: string }[] = [
    { label: 'Home', to: '/' },
  ]
  if (product.value?.category) {
    items.push({
      label: product.value.category,
      to: product.value.categorySlug ? `/shop/${product.value.categorySlug}` : '/shop',
    })
  }
  else {
    items.push({ label: 'Shop', to: '/shop' })
  }
  items.push({ label: product.value?.name || '' })
  return items
})

// Description — sanitized HTML
const descriptionHtml = computed(() => {
  const html = product.value?.shortDescription || product.value?.description || ''
  return html ? sanitizeHtml(html) : ''
})

// Add to bag button label — updates with selected variation price
const addButtonLabel = computed(() => {
  if (isExternal.value) return product.value?.buttonText || 'Buy product'
  if (isVariable.value && !allAttributesSelected.value) return 'Select options'
  return `Add to bag · ${formatCurrency(displayPrice.value * quantity.value)}`
})

// Button disabled state
const addButtonDisabled = computed(() => {
  if (isOutOfStock.value) return true
  if (isVariable.value && !allAttributesSelected.value) return true
  return false
})

async function quickAddRelated(p: NormalizedProduct) {
  try {
    await cart.addItem(p.id)
    toast.success(`${p.name} added to bag`)
  }
  catch {
    toast.error('Failed to add item')
  }
}

function handleAddClick() {
  if (isExternal.value && product.value?.externalUrl) {
    window.open(product.value.externalUrl, '_blank', 'noopener')
  }
  else {
    addToBag()
  }
}
</script>

<template>
  <main v-if="product">
    <!-- Breadcrumb -->
    <div class="pdp__breadcrumb-wrap">
      <SharedBreadcrumb :items="breadcrumbs" />
    </div>

    <!-- Product content -->
    <div class="pdp__content">
      <!-- Gallery -->
      <ProductGallery :images="galleryImages" />

      <!-- Info -->
      <div class="pdp__info">
        <span v-if="product.category" class="pdp__category">{{ product.category }}</span>
        <h1 class="pdp__name">{{ product.name }}</h1>

        <!-- Price -->
        <div class="pdp__price-row">
          <template v-if="displayPriceMax">
            <span class="pdp__price">{{ formatCurrency(displayPrice) }} – {{ formatCurrency(displayPriceMax) }}</span>
          </template>
          <template v-else>
            <span class="pdp__price" :class="{ 'pdp__price--sale': displayOnSale }">
              {{ formatCurrency(displayPrice) }}
            </span>
            <span v-if="displayCompareAt" class="pdp__compare">
              {{ formatCurrency(displayCompareAt) }}
            </span>
          </template>
          <span v-if="product.reviewCount > 0" class="pdp__rating">
            &#9733; {{ product.rating.toFixed(1) }} ({{ product.reviewCount }})
          </span>
        </div>

        <!-- Badge -->
        <span v-if="displayBadge" class="pdp__badge" :class="`pdp__badge--${displayBadge.toLowerCase()}`">
          {{ displayBadge }}
        </span>

        <!-- eslint-disable vue/no-v-html -->
        <div
          v-if="descriptionHtml"
          class="pdp__description"
          v-html="descriptionHtml"
        />
        <!-- eslint-enable vue/no-v-html -->

        <!-- Grouped product: show child items table -->
        <ProductGroupedItems
          v-if="isGrouped && hasGroupedChildren"
          v-model:quantities="groupedQuantities"
          :children="product.groupedChildren"
          @add-to-cart="addGroupedToBag"
        />

        <!-- Variable/simple product: variant selector + add to bag -->
        <template v-else>
          <!-- Variant selector — dynamic attributes -->
          <ProductVariantSelector
            v-if="hasAttributes"
            :attributes="product.attributes"
            :variations="product.variations"
            :selected="selected"
            @select="selectAttribute"
          />

          <!-- Add to bag -->
          <div v-if="!isOutOfStock" class="pdp__actions">
            <ProductQuantityControl v-if="!isExternal" v-model="quantity" />
            <button
              class="pdp__add-btn"
              :disabled="addButtonDisabled"
              @click="handleAddClick"
            >
              {{ addButtonLabel }}
            </button>
          </div>
          <div v-else class="pdp__out-of-stock">
            <p class="pdp__out-of-stock-text">Currently out of stock</p>
          </div>

          <!-- Wishlist -->
          <button v-if="!isExternal" class="pdp__wishlist-btn" @click="toggleWishlist">
            {{ isWishlisted ? '&#9829; Saved' : '&#9825; Save to wishlist' }}
          </button>
        </template>

        <!-- Meta — show variation-specific stock -->
        <ProductMeta
          :availability="displayStockLabel"
          delivery="1-2 business days"
          returns="Free within 30 days"
        />

        <!-- SKU -->
        <p v-if="product.sku" class="pdp__sku">SKU: {{ product.sku }}</p>
      </div>
    </div>

    <!-- Reviews -->
    <div v-if="reviews.length || product.reviewCount > 0" class="pdp__section">
      <ProductReviewList
        :reviews="reviews"
        :average-rating="product.rating"
        :review-count="product.reviewCount"
      />
    </div>

    <!-- Related -->
    <div v-if="related?.length" class="pdp__section">
      <ProductRelatedProducts>
        <ProductCard
          v-for="p in related"
          :key="p.id"
          :product="p"
          @quick-add="quickAddRelated"
        />
      </ProductRelatedProducts>
    </div>
  </main>

  <main v-else-if="pending" class="pdp__loading">
    <UiSkeletonText :lines="5" />
  </main>

  <main v-else class="pdp__not-found">
    <h1>Product not found</h1>
    <p>The product you're looking for doesn't exist or has been removed.</p>
    <NuxtLink to="/shop" class="pdp__back-link">Back to shop</NuxtLink>
  </main>
</template>

<style scoped lang="scss">
.pdp {
  &__breadcrumb-wrap {
    max-width: var(--max-width);
    margin: 0 auto;
    padding: clamp(18px, 3vw, 28px) var(--gutter) 0;
  }

  &__content {
    max-width: var(--max-width);
    margin: 0 auto;
    padding: clamp(20px, 3vw, 36px) var(--gutter);
    display: flex;
    flex-wrap: wrap;
    gap: clamp(28px, 4vw, 60px);
  }

  &__info {
    flex: 1 1 360px;
    max-width: 520px;
  }

  &__category {
    font-size: 11px;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--muted);
  }

  &__name {
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(32px, 3.8vw, 52px);
    line-height: 1.04;
    margin: 12px 0 16px;
    letter-spacing: -0.01em;
  }

  &__price-row {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 24px;
  }

  &__price {
    font-size: 22px;

    &--sale {
      color: #C0392B;
    }
  }

  &__compare {
    font-size: 16px;
    color: var(--muted);
    text-decoration: line-through;
  }

  &__rating {
    font-size: 12px;
    color: var(--muted);
  }

  &__badge {
    display: inline-block;
    padding: 5px 12px;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    margin-bottom: 16px;

    &--sale {
      background: #C0392B;
      color: #fff;
    }

    &--new {
      background: var(--accent);
      color: var(--paper);
    }
  }

  &__description {
    font-size: 15px;
    line-height: 1.7;
    color: var(--muted);
    margin: 0 0 28px;

    :deep(p) {
      margin: 0 0 12px;
      &:last-child { margin-bottom: 0; }
    }
  }

  &__actions {
    display: flex;
    gap: 12px;
    margin-top: 28px;
    margin-bottom: 14px;
  }

  &__add-btn {
    flex: 1;
    background: var(--accent);
    color: var(--paper);
    border: none;
    padding: 0 24px;
    height: 54px;
    font-family: var(--font-body);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    cursor: pointer;
    transition: background var(--duration-fast) ease, opacity var(--duration-fast) ease;

    &:hover:not(:disabled) { background: var(--ink); }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }

  &__out-of-stock {
    margin-top: 28px;
    margin-bottom: 14px;
  }

  &__out-of-stock-text {
    font-family: var(--font-body);
    font-size: 14px;
    font-weight: 600;
    color: #C0392B;
    margin: 0;
    padding: 16px 0;
    border-top: 1px solid var(--line);
    border-bottom: 1px solid var(--line);
  }

  &__wishlist-btn {
    width: 100%;
    background: none;
    color: var(--ink);
    border: 1px solid var(--line);
    padding: 15px;
    font-family: var(--font-body);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    cursor: pointer;
    margin-bottom: 26px;
    transition: border-color var(--duration-fast) ease;

    &:hover { border-color: var(--ink); }
  }

  &__sku {
    font-size: 11px;
    color: var(--muted);
    letter-spacing: 0.06em;
    margin: 16px 0 0;
  }

  &__section {
    max-width: var(--max-width);
    margin: 0 auto;
    padding: clamp(32px, 5vw, 64px) var(--gutter);
  }

  &__loading {
    max-width: 600px;
    margin: 80px auto;
    padding: 0 var(--gutter);
  }

  &__not-found {
    max-width: var(--max-width);
    margin: 0 auto;
    padding: 80px var(--gutter);
    text-align: center;

    h1 {
      font-family: var(--font-display);
      font-size: clamp(28px, 4vw, 42px);
      margin: 0 0 12px;
    }

    p {
      color: var(--muted);
      margin: 0 0 24px;
    }
  }

  &__back-link {
    display: inline-flex;
    padding: 14px 28px;
    background: var(--accent);
    color: var(--paper);
    text-decoration: none;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
}
</style>
