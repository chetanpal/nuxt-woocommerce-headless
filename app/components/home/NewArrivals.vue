<script setup lang="ts">
defineProps<{
  viewAllLink?: string
}>()
</script>

<template>
  <section class="new-arrivals">
    <div class="new-arrivals__inner">
      <!-- Section header -->
      <header class="new-arrivals__header">
        <div class="new-arrivals__header-left">
          <span class="new-arrivals__label label-upper">Just landed</span>
          <h2 class="new-arrivals__heading heading-lg">New Arrivals</h2>
        </div>
        <NuxtLink
          :to="viewAllLink ?? '/shop?new=true'"
          class="new-arrivals__view-all link-underline"
          aria-label="View all new arrivals"
        >
          View all
        </NuxtLink>
      </header>

      <!-- Product grid slot -->
      <div class="new-arrivals__grid">
        <slot />
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.new-arrivals {
  padding-block: clamp(52px, 7vw, 100px);
  background: var(--paper);

  &__inner {
    max-width: var(--max-width);
    margin-inline: auto;
    padding-inline: var(--gutter);
    display: flex;
    flex-direction: column;
    gap: 36px;
  }

  &__header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
  }

  &__header-left {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  &__label {
    color: var(--accent);
    font-size: 10px;
    letter-spacing: 0.2em;
  }

  &__heading {
    margin: 0;
    color: var(--ink);
  }

  &__view-all {
    font-family: var(--font-body);
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink);
    text-decoration: none;
    white-space: nowrap;
    padding-bottom: 4px;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: var(--grid-gap);
  }
}
</style>
