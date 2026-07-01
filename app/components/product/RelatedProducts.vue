<script setup lang="ts">
// No props required — content is provided via the default slot.
</script>

<template>
  <section class="related">
    <h2 class="related__heading">You may also like</h2>
    <div class="related__grid">
      <slot />
    </div>
  </section>
</template>

<style scoped lang="scss">
.related {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.related__heading {
  font-family: var(--font-display);
  font-size: clamp(26px, 4vw, 42px);
  font-weight: 400;
  color: var(--ink);
  margin: 0;
  letter-spacing: -0.01em;
}

.related__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--gutter);
}
</style>
