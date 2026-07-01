<script setup lang="ts">
import type { Toast } from '~/stores/ui'

defineProps<{
  toast: Toast
}>()

defineEmits<{
  dismiss: [id: string]
}>()
</script>

<template>
  <div :class="['toast', `toast--${toast.type}`]" role="alert">
    <span class="toast__message">{{ toast.message }}</span>
    <button
      class="toast__close"
      aria-label="Dismiss"
      @click="$emit('dismiss', toast.id)"
    >
      &times;
    </button>
  </div>
</template>

<style scoped lang="scss">
.toast {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  font-size: 13px;
  animation: mr-fade 0.25s ease both;

  &--success {
    background: var(--accent);
    color: var(--paper);
  }

  &--error {
    background: #8B2E2E;
    color: var(--paper);
  }

  &--info {
    background: var(--ink);
    color: var(--paper);
  }

  &__message {
    flex: 1;
  }

  &__close {
    background: none;
    border: none;
    color: inherit;
    font-size: 18px;
    cursor: pointer;
    padding: 0 4px;
    opacity: 0.7;

    &:hover { opacity: 1; }
  }
}
</style>
