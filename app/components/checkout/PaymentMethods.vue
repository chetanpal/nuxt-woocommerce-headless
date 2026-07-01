<script setup lang="ts">
interface PaymentMethod {
  id: string
  title: string
  description: string
  order: number
}

const props = defineProps<{
  methods: PaymentMethod[]
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [id: string]
}>()

const selectedDetails = computed(() =>
  props.methods?.find(m => m.id === props.modelValue),
)
</script>

<template>
  <section class="checkout-section">
    <h2 class="checkout-section__heading">03 · Payment method</h2>

    <div v-if="methods?.length" class="payment-methods">
      <label
        v-for="method in methods"
        :key="method.id"
        class="payment-method"
        :class="{ 'payment-method--active': modelValue === method.id }"
      >
        <input
          type="radio"
          name="payment_method"
          :value="method.id"
          :checked="modelValue === method.id"
          class="payment-method__radio"
          @change="emit('update:modelValue', method.id)"
        />
        <span class="payment-method__indicator" />
        <span class="payment-method__label">{{ method.title }}</span>
      </label>

      <div
        v-if="selectedDetails?.description"
        class="payment-method__description"
        v-html="sanitizeHtml(selectedDetails.description)"
      />
    </div>

    <div v-else class="payment-methods__loading">
      <div class="skeleton-pulse" style="height: 52px; width: 100%; border-radius: 4px;" />
      <div class="skeleton-pulse" style="height: 52px; width: 100%; border-radius: 4px;" />
    </div>

    <p class="checkout-section__secure">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M10.5 6.5V4.5a3.5 3.5 0 10-7 0v2M3.5 6.5h7a1 1 0 011 1v4a1 1 0 01-1 1h-7a1 1 0 01-1-1v-4a1 1 0 011-1z" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      Your payment is processed securely.
    </p>
  </section>
</template>

<style scoped lang="scss">
.checkout-section {
  display: flex;
  flex-direction: column;
  gap: 20px;

  &__heading {
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--muted);
    margin: 0;
  }

  &__secure {
    display: flex;
    align-items: center;
    gap: 8px;
    font-family: var(--font-body);
    font-size: 12px;
    color: var(--muted);
    margin: 4px 0 0;

    svg { flex-shrink: 0; color: var(--accent); }
  }
}

.payment-methods {
  display: flex;
  flex-direction: column;
  gap: 0;
  border: 1px solid var(--line);
  overflow: hidden;

  &__loading {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
}

.payment-method {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 20px;
  cursor: pointer;
  border-bottom: 1px solid var(--line);
  transition: background 0.15s ease;
  user-select: none;

  &:last-of-type {
    border-bottom: none;
  }

  &:hover {
    background: rgba(0, 0, 0, 0.015);
  }

  &--active {
    background: rgba(31, 77, 59, 0.04);
  }

  &__radio {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
  }

  &__indicator {
    flex-shrink: 0;
    width: 20px;
    height: 20px;
    border: 2px solid var(--line);
    border-radius: 50%;
    position: relative;
    transition: border-color 0.2s ease;

    &::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) scale(0);
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--accent);
      transition: transform 0.2s ease;
    }
  }

  &--active &__indicator {
    border-color: var(--accent);

    &::after {
      transform: translate(-50%, -50%) scale(1);
    }
  }

  &__label {
    font-family: var(--font-body);
    font-size: 14px;
    font-weight: 500;
    color: var(--ink);
  }

  &__description {
    padding: 16px 20px;
    background: var(--paper2);
    border-top: 1px solid var(--line);
    font-family: var(--font-body);
    font-size: 13px;
    line-height: 1.6;
    color: var(--muted);

    :deep(p) {
      margin: 0;
    }
  }
}
</style>
