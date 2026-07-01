<script setup lang="ts">
defineProps<{
  image?: string
  imageAlt?: string
  label?: string
  heading?: string
  body?: string
  ctaLabel?: string
  ctaLink?: string
  stats?: Array<{ value: string; caption: string }>
}>()
</script>

<template>
  <section class="editorial-feature" aria-label="Editorial feature">
    <div class="editorial-feature__inner">
      <!-- Left: text column -->
      <div class="editorial-feature__text mr-reveal">
        <p class="editorial-feature__label label-upper">
          {{ label ?? 'Editorial — No. 03' }}
        </p>

        <h2 class="editorial-feature__heading heading-xl">
          {{ heading ?? 'The Wide-Leg Edit' }}
        </h2>

        <p class="editorial-feature__body body-lg">
          {{ body ?? 'Structured silhouettes meet effortless drape. Discover the season\'s most considered trouser shapes, cut from pure linen and deadstock wool.' }}
        </p>

        <!-- Stat counters -->
        <div class="editorial-feature__stats">
          <template
            v-for="(stat, i) in (stats ?? [{ value: '12', caption: 'Silhouettes' }, { value: '5', caption: 'Natural fabrics' }])"
            :key="i"
          >
            <div v-if="i > 0" class="editorial-feature__stat-divider" aria-hidden="true" />
            <div class="editorial-feature__stat">
              <span class="editorial-feature__stat-value">{{ stat.value }}</span>
              <span class="editorial-feature__stat-caption label-upper">{{ stat.caption }}</span>
            </div>
          </template>
        </div>

        <NuxtLink
          :to="ctaLink ?? '/editorial/wide-leg-edit'"
          class="editorial-feature__cta"
        >
          {{ ctaLabel ?? 'Read the edit' }}
        </NuxtLink>
      </div>

      <!-- Right: image column -->
      <div class="editorial-feature__image-wrap mr-reveal">
        <div class="editorial-feature__image-ratio">
          <img
            :src="image"
            :alt="imageAlt ?? heading ?? 'Editorial image'"
            width="640"
            height="800"
            class="editorial-feature__image hover-zoom"
            loading="lazy"
          >
        </div>
        <!-- Green circle badge -->
        <div class="editorial-feature__badge" aria-hidden="true">
          <span class="editorial-feature__badge-text label-upper">The<br>Edit</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.editorial-feature {
  padding-block: clamp(60px, 8vw, 120px);
  background: var(--paper);
  overflow: hidden;

  &__inner {
    max-width: var(--max-width);
    margin-inline: auto;
    padding-inline: var(--gutter);
    display: flex;
    align-items: center;
    gap: clamp(40px, 6vw, 96px);

    @media (max-width: 760px) {
      flex-direction: column;
    }
  }

  // Text column
  &__text {
    flex: 1 1 0;
    display: flex;
    flex-direction: column;
    gap: 26px;
    min-width: 0;
  }

  &__label {
    color: var(--accent);
    font-size: 10px;
    letter-spacing: 0.2em;
    margin: 0;
  }

  &__heading {
    margin: 0;
    color: var(--ink);
  }

  &__body {
    color: var(--muted);
    margin: 0;
    max-width: 44ch;
  }

  // Stats row
  &__stats {
    display: flex;
    align-items: stretch;
    gap: 28px;
  }

  &__stat-divider {
    width: 1px;
    background: var(--line);
    align-self: stretch;
    flex-shrink: 0;
  }

  &__stat {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  &__stat-value {
    font-family: var(--font-display);
    font-size: clamp(28px, 3.2vw, 44px);
    font-weight: 500;
    color: var(--ink);
    line-height: 1;
    letter-spacing: -0.02em;
  }

  &__stat-caption {
    color: var(--muted);
    font-size: 10px;
    letter-spacing: 0.18em;
  }

  // CTA
  &__cta {
    display: inline-flex;
    align-self: flex-start;
    align-items: center;
    justify-content: center;
    padding: 16px 36px;
    background: var(--ink);
    color: var(--paper);
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    text-decoration: none;
    border: 1.5px solid var(--ink);
    transition:
      background var(--duration-fast) var(--ease-out),
      color var(--duration-fast) var(--ease-out);

    &:hover {
      background: var(--accent);
      border-color: var(--accent);
    }
  }

  // Image column
  &__image-wrap {
    flex: 0 0 clamp(280px, 42%, 560px);
    position: relative;
  }

  &__image-ratio {
    position: relative;
    aspect-ratio: 4 / 5;
    overflow: hidden;
    background: var(--sand);
  }

  &__image {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform var(--duration-slow) var(--ease-out);
  }

  &__image-wrap:hover &__image {
    transform: scale(1.04);
  }

  // Green circle badge overlapping bottom-left
  &__badge {
    position: absolute;
    bottom: -22px;
    left: -22px;
    width: 90px;
    height: 90px;
    border-radius: 50%;
    background: var(--accent);
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    z-index: 2;

    @media (max-width: 760px) {
      width: 72px;
      height: 72px;
      bottom: -18px;
      left: -14px;
    }
  }

  &__badge-text {
    color: var(--paper);
    font-size: 9px;
    letter-spacing: 0.14em;
    line-height: 1.6;
  }
}
</style>
