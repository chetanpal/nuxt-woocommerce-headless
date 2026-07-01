<script setup lang="ts">
import type { GroupedChild } from '~/types/product'

defineProps<{
  children: GroupedChild[]
}>()

const quantities = defineModel<Record<number, number>>('quantities', { required: true })

function setQty(id: number, val: number) {
  quantities.value = { ...quantities.value, [id]: Math.max(0, val) }
}

const hasAnySelected = computed(() =>
  Object.values(quantities.value).some(q => q > 0),
)

const emit = defineEmits<{
  addToCart: []
}>()
</script>

<template>
  <div class="grouped">
    <div
      v-for="child in children"
      :key="child.id"
      class="grouped__item"
      :class="{ 'grouped__item--out': child.stockStatus === 'outofstock' }"
    >
      <!-- Thumbnail -->
      <div class="grouped__image-wrap">
        <img
          v-if="child.image"
          :src="child.image"
          :alt="child.name"
          class="grouped__image"
          loading="lazy"
        />
      </div>

      <!-- Info -->
      <div class="grouped__info">
        <NuxtLink :to="`/product/${child.slug}`" class="grouped__name">
          {{ child.name }}
        </NuxtLink>
        <div class="grouped__price-row">
          <span class="grouped__price" :class="{ 'grouped__price--sale': child.onSale }">
            {{ formatCurrency(child.price) }}
          </span>
          <span v-if="child.compareAtPrice" class="grouped__compare">
            {{ formatCurrency(child.compareAtPrice) }}
          </span>
        </div>
      </div>

      <!-- Quantity -->
      <div class="grouped__qty">
        <template v-if="child.stockStatus !== 'outofstock'">
          <button
            class="grouped__qty-btn"
            aria-label="Decrease"
            :disabled="(quantities[child.id] || 0) <= 0"
            @click="setQty(child.id, (quantities[child.id] || 0) - 1)"
          >−</button>
          <input
            type="number"
            class="grouped__qty-input"
            :value="quantities[child.id] || 0"
            min="0"
            :aria-label="`Quantity for ${child.name}`"
            @change="setQty(child.id, parseInt(($event.target as HTMLInputElement).value) || 0)"
          />
          <button
            class="grouped__qty-btn"
            aria-label="Increase"
            @click="setQty(child.id, (quantities[child.id] || 0) + 1)"
          >+</button>
        </template>
        <span v-else class="grouped__out-label">Out of stock</span>
      </div>
    </div>

    <!-- Add to cart -->
    <button
      class="grouped__add-btn"
      :disabled="!hasAnySelected"
      @click="emit('addToCart')"
    >
      {{ hasAnySelected ? 'Add selected to bag' : 'Select items above' }}
    </button>
  </div>
</template>

<style scoped lang="scss">
.grouped {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.grouped__item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 0;
  border-bottom: 1px solid var(--line);

  &:first-child {
    border-top: 1px solid var(--line);
  }

  &--out {
    opacity: 0.5;
  }
}

.grouped__image-wrap {
  width: 56px;
  height: 56px;
  flex-shrink: 0;
  overflow: hidden;
  background: var(--card);
}

.grouped__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.grouped__info {
  flex: 1;
  min-width: 0;
}

.grouped__name {
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 500;
  color: var(--ink);
  text-decoration: none;
  display: block;
  margin-bottom: 4px;

  &:hover {
    color: var(--accent);
  }
}

.grouped__price-row {
  display: flex;
  gap: 8px;
  align-items: baseline;
}

.grouped__price {
  font-size: 14px;
  font-weight: 600;

  &--sale {
    color: #C0392B;
  }
}

.grouped__compare {
  font-size: 13px;
  color: var(--muted);
  text-decoration: line-through;
}

.grouped__qty {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.grouped__qty-btn {
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: 1px solid var(--line);
  cursor: pointer;
  font-size: 16px;
  color: var(--ink);

  &:hover:not(:disabled) {
    border-color: var(--ink);
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
}

.grouped__qty-input {
  width: 42px;
  height: 34px;
  text-align: center;
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--ink);
  border: 1px solid var(--line);
  border-left: none;
  border-right: none;
  background: var(--paper);
  outline: none;
  -moz-appearance: textfield;

  &::-webkit-inner-spin-button,
  &::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
}

.grouped__out-label {
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #C0392B;
}

.grouped__add-btn {
  margin-top: 24px;
  width: 100%;
  background: var(--accent);
  color: var(--paper);
  border: none;
  padding: 16px 24px;
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background var(--duration-fast) ease, opacity var(--duration-fast) ease;

  &:hover:not(:disabled) {
    background: var(--ink);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}
</style>
