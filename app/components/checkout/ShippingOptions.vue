<script setup lang="ts">
import type { ShippingRate } from '~/types/cart'

defineProps<{
  rates: ShippingRate[]
  loading?: boolean
}>()

const emit = defineEmits<{
  select: [rateId: string]
}>()
</script>

<template>
  <section class="shipping-options">
    <h2 class="shipping-options__heading">Shipping options</h2>

    <!-- Loading state -->
    <div v-if="loading" class="shipping-options__loading">
      <div class="skeleton-pulse shipping-options__skeleton" />
    </div>

    <!-- No rates available -->
    <p v-else-if="!rates.length" class="shipping-options__empty">
      Enter your shipping address to see available options.
    </p>

    <!-- Rates list -->
    <div v-else class="shipping-options__list">
      <label
        v-for="rate in rates"
        :key="rate.rateId"
        class="shipping-options__rate"
        :class="{ 'shipping-options__rate--selected': rate.selected }"
      >
        <input
          type="radio"
          name="shipping_rate"
          :value="rate.rateId"
          :checked="rate.selected"
          class="shipping-options__radio"
          @change="emit('select', rate.rateId)"
        >
        <span class="shipping-options__rate-name">{{ rate.name }}</span>
        <span class="shipping-options__rate-price">
          {{ rate.price === 0 ? 'FREE' : formatCurrency(rate.price) }}
        </span>
      </label>
    </div>
  </section>
</template>

<style scoped lang="scss">
.shipping-options {
  display: flex;
  flex-direction: column;
  gap: 16px;

  &__heading {
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--muted);
    margin: 0;
  }

  &__loading {
    padding: 0;
  }

  &__skeleton {
    height: 56px;
    border-radius: 0;
    background: var(--line);
  }

  &__empty {
    font-family: var(--font-body);
    font-size: 13px;
    color: var(--muted);
    margin: 0;
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  &__rate {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 16px 18px;
    border: 1px solid var(--line);
    cursor: pointer;
    transition: border-color 0.2s ease;

    &:not(:first-child) {
      border-top: none;
    }

    &--selected {
      border-color: var(--accent);
      background: rgba(31, 77, 59, 0.03);

      + .shipping-options__rate {
        border-top-color: var(--accent);
      }
    }

    &:hover:not(&--selected) {
      border-color: var(--muted);
    }
  }

  &__radio {
    width: 18px;
    height: 18px;
    accent-color: var(--accent);
    flex-shrink: 0;
    cursor: pointer;
  }

  &__rate-name {
    flex: 1;
    font-family: var(--font-body);
    font-size: 14px;
    color: var(--ink);
  }

  &__rate-price {
    font-family: var(--font-body);
    font-size: 13px;
    font-weight: 600;
    color: var(--ink);
    letter-spacing: 0.02em;
  }
}

@keyframes skeleton-shimmer {
  0% { opacity: 0.4; }
  50% { opacity: 0.7; }
  100% { opacity: 0.4; }
}

.skeleton-pulse {
  animation: skeleton-shimmer 1.4s ease-in-out infinite;
}
</style>
