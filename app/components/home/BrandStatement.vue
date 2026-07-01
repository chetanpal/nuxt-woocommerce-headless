<script setup lang="ts">
import { brandStatement as defaults } from '~/config/site'

defineProps<{
  ctaLabel?: string
  ctaLink?: string
}>()

const { public: { siteName } } = useRuntimeConfig()
</script>

<template>
  <section class="brand-statement" aria-label="Brand statement">
    <div class="brand-statement__inner">
      <p class="brand-statement__label label-upper">The House of {{ siteName }}</p>

      <h2 class="brand-statement__heading">
        {{ defaults.heading }}<br>
        <em>{{ defaults.headingEmphasis }}</em>
      </h2>

      <p class="brand-statement__body">
        {{ defaults.body }}
      </p>

      <NuxtLink
        :to="ctaLink ?? defaults.ctaLink"
        class="brand-statement__cta"
      >
        {{ ctaLabel ?? defaults.ctaLabel }}
      </NuxtLink>
    </div>
  </section>
</template>

<style scoped lang="scss">
.brand-statement {
  background: var(--accent);
  padding-block: clamp(60px, 9vw, 140px);

  &__inner {
    max-width: var(--max-width);
    margin-inline: auto;
    padding-inline: var(--gutter);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 28px;
  }

  &__label {
    color: #A9CBBC;
    font-size: 10px;
    letter-spacing: 0.22em;
    margin: 0;
  }

  &__heading {
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(40px, 7vw, 110px);
    line-height: 0.94;
    letter-spacing: -0.02em;
    color: var(--paper);
    margin: 0;

    em {
      font-style: italic;
      color: #D7E4DC;
    }
  }

  &__body {
    font-family: var(--font-body);
    font-size: clamp(14px, 1.2vw, 17px);
    line-height: 1.65;
    color: #D7E4DC;
    max-width: 52ch;
    margin: 0;
  }

  &__cta {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-top: 10px;
    padding: 16px 38px;
    background: var(--paper);
    color: var(--ink);
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    text-decoration: none;
    border: 1.5px solid var(--paper);
    transition:
      background var(--duration-fast) var(--ease-out),
      color var(--duration-fast) var(--ease-out);

    &:hover {
      background: transparent;
      color: var(--paper);
    }
  }
}
</style>
