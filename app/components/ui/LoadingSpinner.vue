<script setup lang="ts">
defineProps<{
  size?: 'sm' | 'md' | 'lg'
}>()
</script>

<template>
  <div class="spinner" :class="`spinner--${size || 'md'}`" role="status" aria-label="Loading">
    <svg viewBox="0 0 24 24" fill="none" class="spinner__svg">
      <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" opacity="0.25" />
      <path
        d="M12 2a10 10 0 0 1 10 10"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
      />
    </svg>
  </div>
</template>

<style scoped lang="scss">
.spinner {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--accent);

  &--sm { width: 16px; height: 16px; }
  &--md { width: 24px; height: 24px; }
  &--lg { width: 40px; height: 40px; }

  &__svg {
    width: 100%;
    height: 100%;
    animation: spin 0.8s linear infinite;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
