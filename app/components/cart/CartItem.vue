<script setup lang="ts">
import type { CartItem } from '~/types/cart'

const props = defineProps<{
  item: CartItem
}>()

const emit = defineEmits<{
  updateQty: [key: string, qty: number]
  remove: [key: string]
}>()

function onQtyChange(value: number) {
  emit('updateQty', props.item.key, value)
}

// Build variant summary: "Green · M · $45 each"
const variantSummary = computed(() => {
  const parts: string[] = []
  if (props.item.color) parts.push(props.item.color)
  if (props.item.size) parts.push(props.item.size)
  if (props.item.quantity > 1) parts.push(`${formatCurrency(props.item.price)} each`)
  return parts.join(' · ')
})
</script>

<template>
  <article class="cart-item">
    <NuxtLink :to="`/product/${item.slug}`" class="cart-item__image-wrap">
      <img
        v-if="item.image?.src"
        :src="item.image.thumbnail || item.image.src"
        :alt="item.name"
        class="cart-item__image"
        width="108"
        height="144"
      />
    </NuxtLink>

    <div class="cart-item__body">
      <!-- Top row: Name + Line total -->
      <div class="cart-item__top">
        <NuxtLink :to="`/product/${item.slug}`" class="cart-item__name">{{ item.name }}</NuxtLink>
        <span class="cart-item__line-total">{{ formatCurrency(item.line_total) }}</span>
      </div>

      <!-- Variant info -->
      <span v-if="variantSummary" class="cart-item__meta">{{ variantSummary }}</span>

      <!-- Bottom row: Quantity + Remove -->
      <div class="cart-item__footer">
        <ProductQuantityControl :model-value="item.quantity" @update:model-value="onQtyChange" />
        <button
          class="cart-item__remove"
          @click="emit('remove', item.key)"
        >
          Remove
        </button>
      </div>
    </div>
  </article>
</template>

<style scoped lang="scss">
.cart-item {
  display: flex;
  gap: 20px;
  padding: 28px 0;
  border-bottom: 1px solid var(--line);

  &:first-child {
    border-top: 1px solid var(--line);
  }
}

.cart-item__image-wrap {
  flex-shrink: 0;
  width: 108px;
  height: 144px;
  overflow: hidden;
  background: var(--sand);
  display: block;
}

.cart-item__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.cart-item__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.cart-item__top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.cart-item__name {
  font-family: var(--font-display);
  font-size: clamp(16px, 2vw, 19px);
  font-weight: 400;
  color: var(--ink);
  text-decoration: none;
  line-height: 1.3;
  transition: color 0.2s ease;

  &:hover {
    color: var(--accent);
  }
}

.cart-item__line-total {
  font-family: var(--font-body);
  font-size: 16px;
  font-weight: 500;
  color: var(--ink);
  white-space: nowrap;
  flex-shrink: 0;
}

.cart-item__meta {
  font-family: var(--font-body);
  font-size: 12px;
  color: var(--muted);
  margin: 8px 0 auto;
  line-height: 1.4;
}

.cart-item__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 16px;
}

.cart-item__remove {
  background: none;
  border: none;
  cursor: pointer;
  font-family: var(--font-body);
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
  padding: 4px 0;
  transition: color 0.2s ease;

  &:hover {
    color: var(--ink);
  }
}
</style>
