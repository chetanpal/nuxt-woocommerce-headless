<script setup lang="ts">
import type { NormalizedProduct } from '~/types/product'

const props = defineProps<{
  product: NormalizedProduct
}>()

const emit = defineEmits<{
  quickAdd: [product: NormalizedProduct]
}>()

const wishlist = useWishlistStore()
const isWishlisted = computed(() => wishlist.isWishlisted(props.product.id))

function toggleWishlist(e: Event) {
  e.preventDefault()
  e.stopPropagation()
  wishlist.toggle(props.product.id)
}

// Only simple products can be quick-added from the card.
// Variable/grouped/external products need the full PDP to select options.
const canQuickAdd = computed(() => props.product.type === 'simple')

const quickAddLabel = computed(() => {
  if (props.product.type === 'variable') return 'Select options'
  if (props.product.type === 'grouped') return 'View bundle'
  if (props.product.type === 'external') return 'View details'
  return 'Add to bag'
})

function handleQuickAdd(e: Event) {
  e.preventDefault()
  e.stopPropagation()
  if (canQuickAdd.value) {
    emit('quickAdd', props.product)
  }
  else {
    // Navigate to PDP for products that need option selection
    navigateTo(`/product/${props.product.slug}`)
  }
}

const colorSwatches = computed(() =>
  (props.product.colors || []).slice(0, 4),
)
</script>

<template>
  <NuxtLink
    :to="`/product/${product.slug}`"
    class="product-card hover-zoom-trigger"
  >
    <!-- Image -->
    <div class="product-card__image-wrap">
      <span v-if="!product.image" class="product-card__placeholder">{{ product.category }}</span>
      <img
        v-else
        :src="product.image"
        :alt="product.imageAlt"
        width="400"
        height="533"
        loading="lazy"
        class="product-card__image hover-zoom"
      >

      <!-- Badge -->
      <SharedBadge
        v-if="product.badge"
        :label="product.badge"
        class="product-card__badge"
      />

      <!-- Wishlist button -->
      <button
        class="product-card__wishlist"
        :aria-label="isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'"
        @click="toggleWishlist"
      >
        {{ isWishlisted ? '♥' : '♡' }}
      </button>

      <!-- Quick add / select options -->
      <button
        class="product-card__add"
        @click="handleQuickAdd"
      >
        {{ quickAddLabel }}
      </button>
    </div>

    <!-- Info -->
    <div class="product-card__info">
      <span class="product-card__category">{{ product.category }}</span>
      <span class="product-card__name">{{ product.name }}</span>
      <div class="product-card__price">
        <template v-if="product.priceMax">
          <span>{{ formatCurrency(product.price) }} – {{ formatCurrency(product.priceMax) }}</span>
        </template>
        <template v-else>
          <span>{{ formatCurrency(product.price) }}</span>
          <span v-if="product.compareAtPrice" class="product-card__compare">
            {{ formatCurrency(product.compareAtPrice) }}
          </span>
        </template>
      </div>
      <div v-if="colorSwatches.length" class="product-card__colors">
        <span
          v-for="color in colorSwatches"
          :key="color.name"
          :title="color.name"
          class="product-card__swatch"
          :style="{ background: color.hex }"
        />
      </div>
    </div>
  </NuxtLink>
</template>

<style scoped lang="scss">
.product-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  cursor: pointer;
  text-decoration: none;
  color: inherit;

  // Image container
  &__image-wrap {
    position: relative;
    aspect-ratio: 3 / 4;
    overflow: hidden;
    background: linear-gradient(150deg, #ECE6D8 0%, #DFD7C5 100%);
  }

  &__placeholder {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: #B4AC99;
  }

  &__image {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__badge {
    position: absolute;
    top: 13px;
    left: 13px;
    z-index: 3;
  }

  &__wishlist {
    position: absolute;
    top: 11px;
    right: 11px;
    z-index: 3;
    width: 38px;
    height: 38px;
    border: none;
    background: rgba(242, 239, 230, 0.92);
    color: var(--ink);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    border-radius: 50%;
    font-size: 16px;
    line-height: 1;
    transition: all var(--duration-fast) ease;

    &:hover {
      background: var(--ink);
      color: #fff;
    }
  }

  &__add {
    position: absolute;
    left: 13px;
    right: 13px;
    bottom: 13px;
    z-index: 3;
    background: var(--ink);
    color: var(--paper);
    border: none;
    padding: 14px;
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    cursor: pointer;
    transform: translateY(120%);
    opacity: 0;
    transition:
      transform var(--duration-normal) var(--ease-spring),
      opacity 0.3s ease,
      background var(--duration-fast) ease;

    &:hover {
      background: var(--accent);
    }
  }

  &:hover &__add {
    transform: none;
    opacity: 1;
  }

  // Info
  &__info {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  &__category {
    font-size: 10px;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--muted);
  }

  &__name {
    font-family: var(--font-display);
    font-size: 19px;
    font-weight: 500;
    color: var(--ink);
    line-height: 1.18;
    transition: color var(--duration-fast) ease;
  }

  &:hover &__name {
    color: var(--accent);
  }

  &__price {
    display: flex;
    gap: 9px;
    align-items: baseline;
    font-size: 14px;
    color: var(--ink);
  }

  &__compare {
    font-size: 13px;
    color: var(--muted);
    text-decoration: line-through;
  }

  &__colors {
    display: flex;
    gap: 6px;
    margin-top: 3px;
  }

  &__swatch {
    width: 15px;
    height: 15px;
    border-radius: 50%;
    border: 1px solid rgba(0, 0, 0, 0.16);
    display: inline-block;
  }
}
</style>
