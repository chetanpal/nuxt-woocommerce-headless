<script setup lang="ts">
import { hero as defaults } from '~/config/site'

defineProps<{
  image: string
  title: string
  subtitle: string
  description: string
  ctaLabel: string
  ctaLink: string
  metaLeft?: string
  metaRight?: string
}>()
</script>

<template>
  <section
    class="hero"
    :style="{ backgroundImage: `url(${image})` }"
    aria-label="Hero banner"
  >
    <!-- Gradient overlay -->
    <div class="hero__overlay" aria-hidden="true" />

    <!-- Top meta bar -->
    <div class="hero__meta">
      <span class="hero__meta-label label-upper">{{ metaLeft ?? defaults.metaLeft }}</span>
      <span class="hero__meta-label label-upper">{{ metaRight ?? defaults.metaRight }}</span>
    </div>

    <!-- Bottom content -->
    <div class="hero__content">
      <p class="hero__subtitle label-upper animate-up animate-up-delay-1">
        {{ subtitle }}
      </p>
      <h1 class="hero__title animate-up animate-up-delay-2">
        {{ title }}
      </h1>
      <p class="hero__description animate-up animate-up-delay-3">
        {{ description }}
      </p>
      <div class="hero__actions animate-up animate-up-delay-3">
        <NuxtLink :to="ctaLink" class="hero__btn hero__btn--primary">
          {{ ctaLabel }}
        </NuxtLink>
        <NuxtLink to="/editorial" class="hero__btn hero__btn--ghost">
          Discover the edit
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.hero {
  position: relative;
  min-height: clamp(560px, 86vh, 880px);
  background-color: var(--ink);
  background-size: cover;
  background-position: center top;
  background-repeat: no-repeat;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;

  &__overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      to bottom,
      rgba(26, 26, 21, 0.18) 0%,
      rgba(26, 26, 21, 0.08) 40%,
      rgba(26, 26, 21, 0.64) 100%
    );
    z-index: 1;
  }

  &__meta {
    position: relative;
    z-index: 2;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: clamp(20px, 3vw, 36px) var(--gutter);
  }

  &__meta-label {
    color: rgba(242, 239, 230, 0.72);
    font-size: 10px;
    letter-spacing: 0.18em;
  }

  &__content {
    position: relative;
    z-index: 2;
    max-width: var(--max-width);
    width: 100%;
    margin-inline: auto;
    padding: 0 var(--gutter) clamp(44px, 6vw, 80px);
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 18px;
  }

  &__subtitle {
    color: rgba(242, 239, 230, 0.7);
    font-size: 10px;
    letter-spacing: 0.2em;
    margin: 0;
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(52px, 9vw, 140px);
    line-height: 0.92;
    letter-spacing: -0.02em;
    color: var(--paper);
    margin: 0;
    max-width: 12ch;
  }

  &__description {
    font-family: var(--font-body);
    font-size: clamp(14px, 1.2vw, 16px);
    line-height: 1.6;
    color: rgba(242, 239, 230, 0.78);
    margin: 0;
    max-width: 38ch;
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
    margin-top: 8px;
  }

  &__btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 15px 32px;
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    text-decoration: none;
    transition:
      background var(--duration-fast) var(--ease-out),
      color var(--duration-fast) var(--ease-out),
      border-color var(--duration-fast) var(--ease-out);

    &--primary {
      background: var(--accent);
      color: var(--paper);
      border: 1.5px solid var(--accent);

      &:hover {
        background: var(--accent2);
        border-color: var(--accent2);
      }
    }

    &--ghost {
      background: transparent;
      color: var(--paper);
      border: 1.5px solid rgba(242, 239, 230, 0.5);

      &:hover {
        border-color: var(--paper);
        background: rgba(242, 239, 230, 0.08);
      }
    }
  }
}
</style>
