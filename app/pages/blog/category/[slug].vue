<script setup lang="ts">
import type { NormalizedPost } from '~/types/post'

const route = useRoute()
const router = useRouter()
const slug = computed(() => route.params.slug as string)
const currentPage = computed(() => Number(route.query.page) || 1)

// Format slug into readable title: "style-guides" → "Style Guides"
const categoryTitle = computed(() =>
  slug.value
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' '),
)

const { data: blogData, pending } = await useAsyncData(
  () => `blog-category-${slug.value}-${currentPage.value}`,
  () => $fetch<{ posts: NormalizedPost[]; total: number; totalPages: number }>('/api/wp/posts', {
    params: { category: slug.value, page: currentPage.value, per_page: 9 },
    timeout: 10000,
  }).catch(() => ({ posts: [] as NormalizedPost[], total: 0, totalPages: 1 })),
  { watch: [slug, currentPage], default: () => ({ posts: [], total: 0, totalPages: 1 }) },
)

const posts = computed(() => blogData.value?.posts || [])
const totalPages = computed(() => blogData.value?.totalPages || 1)

function changePage(page: number) {
  router.push({ query: { ...route.query, page: page > 1 ? page : undefined } })
}

useSeo({
  title: `${categoryTitle.value} — Blog`,
  description: `Articles about ${categoryTitle.value.toLowerCase()} from ${useRuntimeConfig().public.siteName}.`,
  breadcrumbs: [
    { name: 'Home', url: '/' },
    { name: 'Blog', url: '/blog' },
    { name: categoryTitle.value, url: `/blog/category/${slug.value}` },
  ],
})
</script>

<template>
  <main class="blog-category">
    <div class="blog-category__header">
      <SharedBreadcrumb :items="[
        { label: 'Blog', to: '/blog' },
        { label: categoryTitle },
      ]" />
      <h1 class="blog-category__title">{{ categoryTitle }}</h1>
    </div>

    <div class="blog-category__grid">
      <template v-if="pending">
        <UiSkeletonCard v-for="i in 6" :key="i" />
      </template>
      <template v-else-if="posts.length">
        <BlogCard
          v-for="post in posts"
          :key="post.id"
          :post="post"
        />
      </template>
      <div v-else class="blog-category__empty">
        <p>No posts in this category.</p>
        <NuxtLink to="/blog" class="blog-category__back">View all posts</NuxtLink>
      </div>
    </div>

    <ShopPagination
      v-if="totalPages > 1"
      :current-page="currentPage"
      :total-pages="totalPages"
      @change-page="changePage"
    />
  </main>
</template>

<style scoped lang="scss">
.blog-category {
  max-width: var(--max-width);
  margin: 0 auto;
  padding: clamp(28px, 4vw, 56px) var(--gutter) clamp(48px, 6vw, 88px);

  &__header {
    margin-bottom: clamp(28px, 4vw, 48px);
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(34px, 5vw, 60px);
    margin: 12px 0 0;
    letter-spacing: -0.01em;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: clamp(24px, 3vw, 40px);
  }

  &__empty {
    grid-column: 1 / -1;
    text-align: center;
    padding: 80px 0;
    color: var(--muted);
  }

  &__back {
    display: inline-block;
    margin-top: 16px;
    font-size: 12px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--accent);
  }
}
</style>
