<script setup lang="ts">
export interface ValueProp {
  tag: string
  title: string
  body: string
}

const props = withDefaults(defineProps<{
  items?: ValueProp[]
}>(), {
  items: () => [
    {
      tag: 'Craftsmanship',
      title: 'Made to outlast',
      body: 'Every piece is cut and sewn by skilled artisans using time-honoured techniques that produce garments built to last decades.',
    },
    {
      tag: 'Sustainability',
      title: 'Responsible by design',
      body: 'We source only certified natural fibres and deadstock fabrics — minimising waste at every step of production.',
    },
    {
      tag: 'Returns',
      title: 'Effortless exchanges',
      body: 'Free returns within 60 days. No questions asked. We want you to love what you wear, or we\'ll make it right.',
    },
  ],
})
</script>

<template>
  <section class="value-props" aria-label="Value propositions">
    <div class="value-props__inner">
      <ul class="value-props__list" role="list">
        <li
          v-for="(item, i) in items"
          :key="i"
          class="value-props__item"
        >
          <span class="value-props__tag label-upper">{{ item.tag }}</span>
          <h3 class="value-props__title">{{ item.title }}</h3>
          <p class="value-props__body body-md">{{ item.body }}</p>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped lang="scss">
.value-props {
  padding-block: clamp(48px, 6vw, 88px);
  background: var(--paper);
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);

  &__inner {
    max-width: var(--max-width);
    margin-inline: auto;
    padding-inline: var(--gutter);
  }

  &__list {
    display: flex;
    list-style: none;
    margin: 0;
    padding: 0;

    @media (max-width: 760px) {
      flex-direction: column;
    }
  }

  &__item {
    flex: 1 1 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 0 clamp(20px, 3vw, 48px);
    border-top: 2px solid var(--ink);
    padding-top: 28px;

    // Vertical dividers between items
    & + & {
      border-right: none;
      border-left: 1px solid var(--line);

      @media (max-width: 760px) {
        border-left: none;
        border-top: 1px solid var(--line);
        padding-top: 28px;
        margin-top: 8px;
      }
    }

    &:first-child {
      padding-left: 0;
    }

    &:last-child {
      padding-right: 0;
    }

    @media (max-width: 760px) {
      padding-inline: 0;
    }
  }

  &__tag {
    color: var(--accent);
    font-size: 10px;
    letter-spacing: 0.2em;
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(20px, 2vw, 26px);
    line-height: 1.15;
    letter-spacing: -0.01em;
    color: var(--ink);
    margin: 0;
  }

  &__body {
    color: var(--muted);
    margin: 0;
    max-width: 36ch;
  }
}
</style>
