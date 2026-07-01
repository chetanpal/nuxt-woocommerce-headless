<script setup lang="ts">
defineProps<{
  subtotal: number
  shipping: number
  shippingLabel?: string
  discount?: number
  tax?: number
  total: number
  hasItems: boolean
}>()
</script>

<template>
  <aside class="summary" aria-label="Order summary">
    <h2 class="summary__title">Summary</h2>

    <dl class="summary__rows">
      <div class="summary__row">
        <dt>Subtotal</dt>
        <dd>{{ formatCurrency(subtotal) }}</dd>
      </div>
      <div class="summary__row">
        <dt>{{ shippingLabel || 'Shipping' }}</dt>
        <dd>{{ shipping === 0 ? 'Free' : formatCurrency(shipping) }}</dd>
      </div>
      <div v-if="discount && discount > 0" class="summary__row">
        <dt>Discount</dt>
        <dd class="summary__discount">-{{ formatCurrency(discount) }}</dd>
      </div>
      <div v-if="tax && tax > 0" class="summary__row">
        <dt>Tax</dt>
        <dd>{{ formatCurrency(tax) }}</dd>
      </div>
      <div class="summary__row summary__row--total">
        <dt>Total</dt>
        <dd>{{ formatCurrency(total) }}</dd>
      </div>
    </dl>

    <NuxtLink
      to="/checkout"
      class="summary__cta"
      :class="{ 'summary__cta--disabled': !hasItems }"
      :aria-disabled="!hasItems"
    >
      Proceed to checkout
    </NuxtLink>

    <NuxtLink to="/shop" class="summary__continue">
      Continue shopping
    </NuxtLink>
  </aside>
</template>

<style scoped lang="scss">
.summary {
  background: var(--card);
  border: 1px solid var(--line);
  padding: 30px;
  display: flex;
  flex-direction: column;
}

.summary__title {
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 500;
  color: var(--ink);
  margin: 0 0 24px;
}

.summary__rows {
  display: flex;
  flex-direction: column;
  margin: 0 0 24px;
  padding: 0;
}

.summary__row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 12px;
  font-family: var(--font-body);
  font-size: 14px;

  dt {
    color: var(--muted);
    font-weight: 400;
  }

  dd {
    color: var(--ink);
    font-weight: 500;
    margin: 0;
  }

  &--total {
    padding-top: 16px;
    margin-top: 6px;
    margin-bottom: 0;
    border-top: 1px solid var(--line);
    font-size: 18px;

    dt, dd {
      font-weight: 600;
      color: var(--ink);
    }
  }
}

.summary__discount {
  color: var(--accent) !important;
}

.summary__cta {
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
  letter-spacing: 0.16em;
  text-transform: uppercase;
  text-decoration: none;
  transition: background 0.2s ease;
  cursor: pointer;

  &:hover {
    background: var(--ink);
  }

  &--disabled {
    opacity: 0.4;
    pointer-events: none;
  }
}

.summary__continue {
  display: block;
  text-align: center;
  padding: 14px 0 0;
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  text-decoration: none;
  color: var(--ink);
  transition: color 0.2s ease;

  &:hover {
    color: var(--accent);
  }
}
</style>
