<script setup lang="ts">
import type { WpPage } from '~/types/page'

const route = useRoute()
const slugParts = route.params.slug as string[]
const slug = slugParts.join('/')

// Known CPT prefixes — first segment maps to a WP REST API endpoint
const CPT_PREFIXES: Record<string, string> = {
  editorial: 'editorial',
  lookbook: 'lookbook',
  campaign: 'campaign',
  store: 'store',
}

const cptType = CPT_PREFIXES[slugParts[0]] || null
const contentSlug = cptType && slugParts.length > 1 ? slugParts[1] : slugParts[0]

const { data: page, pending } = await useAsyncData(
  `content-${slug}`,
  async () => {
    // If URL starts with a known CPT prefix (e.g. /editorial/my-post), try that endpoint first
    if (cptType && slugParts.length > 1) {
      try {
        return await $fetch<WpPage>(`/api/wp/cpt/${cptType}/${contentSlug}`)
      }
      catch {
        // Fall through to pages
      }
    }
    // Default: try as a WP page
    return await $fetch<WpPage>(`/api/wp/pages/${slug}`).catch(() => null)
  },
)

if (!pending.value && !page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page Not Found', fatal: true })
}

useSeo({
  title: page.value?.title?.rendered || 'Page',
  description: page.value?.excerpt?.rendered?.replace(/<[^>]+>/g, '') || '',
})
</script>

<template>
  <main class="cpt-page">
    <template v-if="pending">
      <div class="cpt-page__skeleton">
        <UiSkeletonText :lines="1" width="50%" />
        <UiSkeletonText :lines="6" />
      </div>
    </template>

    <template v-else-if="page">
      <h1 class="cpt-page__title">{{ page.title.rendered }}</h1>
      <!-- eslint-disable-next-line vue/no-v-html -->
      <div class="cpt-page__content" v-html="sanitizeHtml(page.content.rendered)" />
    </template>

    <template v-else>
      <div class="cpt-page__empty">
        <p>Page not found.</p>
        <NuxtLink to="/" class="link-underline">Back to home</NuxtLink>
      </div>
    </template>
  </main>
</template>

<style scoped lang="scss">
.cpt-page {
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

  &__empty {
    text-align: center;
    padding: 80px 0;
    color: var(--muted);
  }
}
</style>
