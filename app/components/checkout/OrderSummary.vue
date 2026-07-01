<script setup lang="ts">
import type { CartItem } from '~/types/cart'

defineProps<{
  items: CartItem[]
  subtotal: number
  shipping: number
  shippingLabel?: string
  discount?: number
  tax?: number
  total: number
  isSubmitting?: boolean
}>()

const emit = defineEmits<{
  'place-order': []
}>()
</script>

<template>
  <aside class="order-summary" aria-label="Order summary">
    <h2 class="order-summary__title">Your Order</h2>

    <ul class="order-summary__items">
      <li
        v-for="item in items"
        :key="item.key"
        class="order-summary__item"
      >
        <div class="order-summary__item-image-wrap">
          <img
            :src="item.image?.thumbnail || item.image?.src || ''"
            :alt="item.name"
            class="order-summary__item-image"
            loading="lazy"
          />
          <span class="order-summary__item-qty">{{ item.quantity }}</span>
        </div>

        <div class="order-summary__item-info">
          <p class="order-summary__item-name">{{ item.name }}</p>
          <p v-if="item.color || item.size" class="order-summary__item-variant">
            <template v-if="item.color">{{ item.color }}</template>
            <template v-if="item.color && item.size"> · </template>
            <template v-if="item.size">{{ item.size }}</template>
          </p>
        </div>

        <span class="order-summary__item-price">{{ formatCurrency(item.line_total) }}</span>
      </li>
    </ul>

    <dl class="order-summary__rows">
      <div class="order-summary__row">
        <dt class="order-summary__row-label">Subtotal</dt>
        <dd class="order-summary__row-value">{{ formatCurrency(subtotal) }}</dd>
      </div>
      <div v-if="discount && discount > 0" class="order-summary__row">
        <dt class="order-summary__row-label">Discount</dt>
        <dd class="order-summary__row-value order-summary__row-value--discount">-{{ formatCurrency(discount) }}</dd>
      </div>
      <div class="order-summary__row">
        <dt class="order-summary__row-label">{{ shippingLabel || 'Shipping' }}</dt>
        <dd class="order-summary__row-value">
          {{ shipping === 0 ? 'Free' : formatCurrency(shipping) }}
        </dd>
      </div>
      <div v-if="tax && tax > 0" class="order-summary__row">
        <dt class="order-summary__row-label">Tax</dt>
        <dd class="order-summary__row-value">{{ formatCurrency(tax) }}</dd>
      </div>
      <div class="order-summary__row order-summary__row--total">
        <dt class="order-summary__row-label">Total</dt>
        <dd class="order-summary__row-value">{{ formatCurrency(total) }}</dd>
      </div>
    </dl>

    <button
      type="button"
      class="order-summary__cta"
      :disabled="isSubmitting"
      @click="emit('place-order')"
    >
      <template v-if="isSubmitting">Processing...</template>
      <template v-else>Place order</template>
    </button>
  </aside>
</template>

<style scoped lang="scss">
.order-summary {
  background: var(--card);
  border: 1px solid var(--line);
  padding: 28px 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;

  &__title {
    font-family: var(--font-display);
    font-size: 22px;
    font-weight: 400;
    color: var(--ink);
    margin: 0;
    padding-bottom: 4px;
  }

  &__items {
    display: flex;
    flex-direction: column;
    gap: 16px;
    list-style: none;
    margin: 0;
    padding: 0 0 20px;
    border-bottom: 1px solid var(--line);
  }

  &__item {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  &__item-image-wrap {
    position: relative;
    flex-shrink: 0;
    width: 56px;
    height: 56px;
    background: var(--paper);
    border: 1px solid var(--line);
    border-radius: 4px;
  }

  &__item-image {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
    border-radius: 3px;
  }

  &__item-qty {
    position: absolute;
    top: -6px;
    right: -6px;
    min-width: 20px;
    height: 20px;
    padding: 0 5px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--ink);
    color: var(--paper);
    border-radius: 50%;
    font-family: var(--font-body);
    font-size: 10px;
    font-weight: 700;
    line-height: 1;
    z-index: 2;
  }

  &__item-info {
    flex: 1;
    min-width: 0;
  }

  &__item-name {
    font-family: var(--font-display);
    font-size: 14px;
    font-weight: 400;
    color: var(--ink);
    margin: 0 0 3px;
    line-height: 1.3;
  }

  &__item-variant {
    font-family: var(--font-body);
    font-size: 11px;
    color: var(--muted);
    margin: 0;
  }

  &__item-price {
    font-family: var(--font-body);
    font-size: 14px;
    font-weight: 600;
    color: var(--ink);
    white-space: nowrap;
    flex-shrink: 0;
  }

  &__rows {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
  }

  &__row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 10px 0;
    border-bottom: 1px solid var(--line);

    &:first-child { border-top: 1px solid var(--line); }

    &--total {
      border-top: 1px solid var(--ink);
      border-bottom: none;
      margin-top: 4px;
      padding-top: 14px;

      .order-summary__row-label,
      .order-summary__row-value {
        font-size: 15px;
        color: var(--ink);
      }
    }
  }

  &__row-label {
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--muted);
  }

  &__row-value {
    font-family: var(--font-body);
    font-size: 13px;
    font-weight: 600;
    color: var(--ink);
    margin: 0;

    &--discount { color: var(--accent); }
  }

  &__cta {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    padding: 16px 24px;
    background: var(--accent);
    color: var(--paper);
    font-family: var(--font-body);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    border: none;
    cursor: pointer;
    transition: opacity 0.2s ease;

    &:hover:not(:disabled) { opacity: 0.88; }
    &:disabled { opacity: 0.5; cursor: not-allowed; }

    @media (max-width: 860px) {
      display: none;
    }
  }
}
</style>
