<script setup lang="ts">
// Skeleton loading card — matches ProductCard dimensions
</script>

<template>
  <div class="skeleton-card" aria-hidden="true">
    <div class="skeleton-card__image skeleton-pulse" />
    <div class="skeleton-card__body">
      <div class="skeleton-card__line skeleton-pulse" style="width: 40%" />
      <div class="skeleton-card__line skeleton-card__line--title skeleton-pulse" style="width: 75%" />
      <div class="skeleton-card__line skeleton-pulse" style="width: 30%" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.skeleton-card {
  display: flex;
  flex-direction: column;
  gap: 14px;

  &__image {
    aspect-ratio: 3 / 4;
    background: var(--sand);
    border-radius: 0;
  }

  &__body {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__line {
    height: 12px;
    background: var(--sand);
    border-radius: 2px;

    &--title {
      height: 16px;
    }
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
