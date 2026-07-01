<script setup lang="ts">
const props = defineProps<{
  modelValue: number
}>()

const emit = defineEmits<{
  'update:modelValue': [value: number]
}>()

function decrement() {
  if (props.modelValue > 1) {
    emit('update:modelValue', props.modelValue - 1)
  }
}

function increment() {
  emit('update:modelValue', props.modelValue + 1)
}
</script>

<template>
  <div class="qty" role="group" aria-label="Quantity">
    <button
      class="qty__btn"
      :disabled="modelValue <= 1"
      aria-label="Decrease quantity"
      @click="decrement"
    >
      <svg width="14" height="2" viewBox="0 0 14 2" fill="none" aria-hidden="true">
        <path d="M1 1h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
    </button>

    <output class="qty__value" aria-live="polite">{{ modelValue }}</output>

    <button
      class="qty__btn"
      aria-label="Increase quantity"
      @click="increment"
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <path d="M7 1v12M1 7h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
    </button>
  </div>
</template>

<style scoped lang="scss">
.qty {
  display: inline-flex;
  align-items: stretch;
  border: 1px solid var(--ink);
}

.qty__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 54px;
  background: transparent;
  border: none;
  color: var(--ink);
  cursor: pointer;
  transition: background 0.2s ease;

  &:hover:not(:disabled) {
    background: var(--card);
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
}

.qty__value {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 54px;
  height: 54px;
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 600;
  color: var(--ink);
  border-left: 1px solid var(--ink);
  border-right: 1px solid var(--ink);
  user-select: none;
}
</style>
