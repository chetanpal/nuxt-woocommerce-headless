<script setup lang="ts">
import type { WpPage } from '~/types/page'

const route = useRoute()
const slug = computed(() => route.params.slug as string)

const { data: page, pending, error } = await useAsyncData(
  `page-${slug.value}`,
  () => $fetch<WpPage>(`/api/wp/pages/${slug.value}`).catch(() => null),
)

if (!pending.value && !page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page Not Found', fatal: true })
}

useSeo({
  title: page.value?.title?.rendered || '',
  description: page.value?.excerpt?.rendered?.replace(/<[^>]+>/g, '') || '',
})
</script>

<template>
  <main class="wp-page">
    <template v-if="pending">
      <div class="wp-page__skeleton">
        <UiSkeletonText :lines="1" width="50%" />
        <UiSkeletonText :lines="6" />
      </div>
    </template>

    <template v-else-if="page">
      <h1 class="wp-page__title">{{ page.title.rendered }}</h1>
      <!-- eslint-disable-next-line vue/no-v-html -->
      <div class="wp-page__content" v-html="sanitizeHtml(page.content.rendered)" />
    </template>
  </main>
</template>

<style scoped lang="scss">
.wp-page {
  max-width: 820px;
  margin: 0 auto;
  padding: clamp(28px, 4vw, 56px) var(--gutter) clamp(48px, 6vw, 88px);

  &__skeleton {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding-top: 40px;
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(34px, 5vw, 60px);
    margin: 0 0 32px;
    letter-spacing: -0.01em;
    line-height: 1.1;
  }

  &__content {
    font-size: 16px;
    line-height: 1.8;

    :deep(h2) {
      font-family: var(--font-display);
      font-size: 28px;
      font-weight: 500;
      margin: 48px 0 16px;
    }

    :deep(p) { margin: 0 0 24px; }

    :deep(img) {
      max-width: 100%;
      height: auto;
      margin: 32px 0;
    }
  }
}
</style>
