<script setup lang="ts">
import type { NormalizedPost } from '~/types/post'

useSeo({
  title: 'Blog',
  description: `Stories, style guides, and editorials from ${useRuntimeConfig().public.siteName}.`,
  type: 'website',
})

const route = useRoute()
const router = useRouter()
const currentPage = computed(() => Number(route.query.page) || 1)

const { data: blogData, pending } = await useAsyncData(
  () => `blog-listing-${currentPage.value}`,
  () => $fetch<{ posts: NormalizedPost[]; total: number; totalPages: number }>('/api/wp/posts', {
    params: { page: currentPage.value, per_page: 9 },
    timeout: 10000,
  }).catch(() => ({ posts: [] as NormalizedPost[], total: 0, totalPages: 1 })),
  { watch: [currentPage], default: () => ({ posts: [], total: 0, totalPages: 1 }) },
)

const posts = computed(() => blogData.value?.posts || [])
const totalPages = computed(() => blogData.value?.totalPages || 1)

function changePage(page: number) {
  router.push({ query: { ...route.query, page: page > 1 ? page : undefined } })
}
</script>

<template>
  <main class="blog-page">
    <div class="blog-page__header">
      <span class="blog-page__label">Journal</span>
      <h1 class="blog-page__title">The Edit</h1>
    </div>

    <div class="blog-page__grid">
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
      <div v-else class="blog-page__empty">
        <p>No posts found.</p>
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
.blog-page {
  max-width: var(--max-width);
  margin: 0 auto;
  padding: clamp(28px, 4vw, 56px) var(--gutter) clamp(48px, 6vw, 88px);

  &__header {
    margin-bottom: clamp(28px, 4vw, 48px);
  }

  &__label {
    font-size: 11px;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--accent);
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(34px, 5vw, 66px);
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
}
</style>
