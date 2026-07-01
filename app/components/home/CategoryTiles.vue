<script setup lang="ts">
export interface CategoryTile {
  name: string
  image: string
  number: string
  to: string
}

defineProps<{
  categories: CategoryTile[]
}>()
</script>

<template>
  <section class="category-tiles">
    <div class="category-tiles__inner">
      <!-- Section header -->
      <header class="category-tiles__header">
        <h2 class="category-tiles__heading heading-md">Shop by category</h2>
        <span class="category-tiles__sub label-upper">Four edits</span>
      </header>

      <!-- Tiles grid -->
      <div class="category-tiles__grid">
        <NuxtLink
          v-for="cat in categories"
          :key="cat.name"
          :to="cat.to"
          class="category-tiles__tile hover-zoom-trigger"
          :style="{ backgroundImage: `url(${cat.image})` }"
          :aria-label="`Shop ${cat.name}`"
        >
          <!-- Gradient overlay -->
          <div class="category-tiles__tile-overlay" aria-hidden="true" />

          <!-- Image zoom target -->
          <div class="category-tiles__tile-bg hover-zoom" aria-hidden="true" />

          <!-- Number badge — top left -->
          <span class="category-tiles__tile-number label-upper-sm">{{ cat.number }}</span>

          <!-- Category name — bottom left -->
          <span class="category-tiles__tile-name">{{ cat.name }}</span>

          <!-- Arrow — bottom right -->
          <span class="category-tiles__tile-arrow" aria-hidden="true">&#x2192;</span>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.category-tiles {
  padding-block: clamp(52px, 7vw, 100px);
  background: var(--paper2);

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
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
  }

  &__heading {
    margin: 0;
    color: var(--ink);
  }

  &__sub {
    color: #565349;
    font-size: 10px;
    letter-spacing: 0.18em;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
    gap: var(--grid-gap);
  }

  // Individual tile
  &__tile {
    position: relative;
    display: block;
    aspect-ratio: 3 / 4;
    overflow: hidden;
    background-color: var(--sand);
    background-size: cover;
    background-position: center;
    text-decoration: none;
    color: var(--paper);

    &:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
  }

  &__tile-bg {
    position: absolute;
    inset: 0;
    background-size: cover;
    background-position: center;
  }

  &__tile-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      to bottom,
      rgba(26, 26, 21, 0.08) 0%,
      rgba(26, 26, 21, 0.55) 100%
    );
    z-index: 1;
    transition: background var(--duration-normal) var(--ease-out);
  }

  &__tile:hover &__tile-overlay {
    background: linear-gradient(
      to bottom,
      rgba(26, 26, 21, 0.12) 0%,
      rgba(26, 26, 21, 0.68) 100%
    );
  }

  &__tile-number {
    position: absolute;
    top: 16px;
    left: 16px;
    z-index: 2;
    color: rgba(242, 239, 230, 0.56);
    font-size: 10px;
    letter-spacing: 0.2em;
  }

  &__tile-name {
    position: absolute;
    bottom: 20px;
    left: 20px;
    z-index: 2;
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(20px, 2.2vw, 28px);
    line-height: 1.1;
    letter-spacing: -0.01em;
  }

  &__tile-arrow {
    position: absolute;
    bottom: 20px;
    right: 20px;
    z-index: 2;
    font-size: 20px;
    line-height: 1;
    opacity: 0.8;
    transition: transform var(--duration-normal) var(--ease-spring), opacity var(--duration-fast) ease;
  }

  &__tile:hover &__tile-arrow {
    transform: translate(4px, -4px);
    opacity: 1;
  }
}
</style>
