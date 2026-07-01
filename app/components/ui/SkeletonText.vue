<script setup lang="ts">
defineProps<{
  lines?: number
}>()
</script>

<template>
  <div class="skeleton-text" aria-hidden="true">
    <div
      v-for="i in (lines || 3)"
      :key="i"
      class="skeleton-text__line skeleton-pulse"
      :style="{ width: i === (lines || 3) ? '60%' : '100%' }"
    />
  </div>
</template>

<style scoped lang="scss">
.skeleton-text {
  display: flex;
  flex-direction: column;
  gap: 10px;

  &__line {
    height: 14px;
    background: var(--sand);
    border-radius: 2px;
  }
}

.skeleton-pulse {
  animation: skeleton-pulse 1.5s ease-in-out infinite;
}

@keyframes skeleton-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
</style>
