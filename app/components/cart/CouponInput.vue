<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  appliedCoupon?: string
  discountAmount?: number
}>()

const emit = defineEmits<{
  apply: [code: string]
  remove: []
}>()

const code = ref('')
const error = ref('')

function applyCode() {
  const trimmed = code.value.trim()
  if (!trimmed) {
    error.value = 'Please enter a coupon code.'
    return
  }
  error.value = ''
  emit('apply', trimmed)
  code.value = ''
}

function removeCoupon() {
  emit('remove')
  error.value = ''
}

// Uses auto-imported formatCurrency from ~/utils/formatCurrency.ts
</script>

<template>
  <div class="coupon">
    <p class="coupon__heading">Discount code</p>

    <div v-if="appliedCoupon" class="coupon__applied">
      <div class="coupon__applied-info">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M2 7l3.5 3.5L12 3" stroke="var(--accent)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span class="coupon__code">{{ appliedCoupon }}</span>
        <span v-if="discountAmount" class="coupon__discount">−{{ formatCurrency(discountAmount) }}</span>
      </div>
      <button
        class="coupon__remove"
        aria-label="Remove coupon"
        @click="removeCoupon"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </button>
    </div>

    <div v-else class="coupon__form">
      <label class="visually-hidden" for="coupon-input">Coupon code</label>
      <input
        id="coupon-input"
        v-model="code"
        class="coupon__input"
        type="text"
        placeholder="Enter code"
        autocomplete="off"
        spellcheck="false"
        @keydown.enter="applyCode"
      />
      <button class="coupon__apply" @click="applyCode">Apply</button>
    </div>

    <p v-if="error" class="coupon__error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped lang="scss">
.coupon {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.coupon__heading {
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
  margin: 0;
}

.coupon__form {
  display: flex;
  gap: 0;
  border: 1px solid var(--line);
}

.coupon__input {
  flex: 1;
  padding: 12px 14px;
  font-family: var(--font-body);
  font-size: 13px;
  color: var(--ink);
  background: var(--paper);
  border: none;
  outline: none;
  min-width: 0;

  &::placeholder {
    color: var(--muted);
  }
}

.coupon__apply {
  padding: 12px 18px;
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  background: var(--ink);
  color: var(--paper);
  border: none;
  cursor: pointer;
  white-space: nowrap;
  transition: opacity 0.2s ease;
  flex-shrink: 0;

  &:hover {
    opacity: 0.85;
  }
}

.coupon__applied {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid var(--accent);
  background: var(--card);
}

.coupon__applied-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.coupon__code {
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.coupon__discount {
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 600;
  color: var(--accent);
}

.coupon__remove {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: transparent;
  border: none;
  color: var(--muted);
  cursor: pointer;
  flex-shrink: 0;
  transition: color 0.2s ease;

  &:hover {
    color: var(--ink);
  }
}

.coupon__error {
  font-family: var(--font-body);
  font-size: 12px;
  color: #c0392b;
  margin: 0;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
