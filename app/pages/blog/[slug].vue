<script setup lang="ts">
import type { NormalizedPost } from '~/types/post'

const route = useRoute()
const slug = computed(() => route.params.slug as string)

const { data: post, pending } = await useAsyncData(
  `blog-${slug.value}`,
  () => $fetch<NormalizedPost>(`/api/wp/posts/${slug.value}`, { timeout: 10000 })
    .catch(() => null),
)

// Sanitize blog content (WP content may contain unsafe HTML)
const sanitizedContent = computed(() => {
  if (!post.value?.content) return ''
  return sanitizeHtml(post.value.content)
})

useSeo({
  title: post.value?.title || 'Blog Post',
  description: post.value?.excerpt || '',
  type: 'article',
  image: post.value?.featuredImage?.src,
  publishedTime: post.value?.date,
  modifiedTime: post.value?.modified,
  article: post.value ? {
    headline: post.value.title,
    author: post.value.author || useRuntimeConfig().public.siteName,
    datePublished: post.value.date,
    dateModified: post.value.modified,
    image: post.value.featuredImage?.src,
    section: post.value.category?.name,
  } : undefined,
  breadcrumbs: [
    { name: 'Home', url: '/' },
    { name: 'Blog', url: '/blog' },
    { name: post.value?.title || 'Post', url: `/blog/${slug.value}` },
  ],
})
</script>

<template>
  <main class="blog-post">
    <template v-if="pending">
      <div class="blog-post__skeleton">
        <UiSkeletonText :lines="1" width="60%" />
        <UiSkeletonText :lines="1" width="30%" />
        <UiSkeletonText :lines="8" />
      </div>
    </template>

    <template v-else-if="post">
      <SharedBreadcrumb :items="[
        { label: 'Blog', to: '/blog' },
        { label: post.title },
      ]" />

      <article class="blog-post__article">
        <header class="blog-post__header">
          <span v-if="post.category" class="blog-post__category">{{ post.category.name }}</span>
          <h1 class="blog-post__title">{{ post.title }}</h1>
          <div class="blog-post__meta">
            <span v-if="post.author">By {{ post.author }}</span>
            <span v-if="post.dateFormatted">{{ post.dateFormatted }}</span>
            <span>{{ post.readingTime }} min read</span>
          </div>
        </header>

        <div v-if="post.featuredImage" class="blog-post__hero">
          <img
            :src="post.featuredImage.src"
            :alt="post.featuredImage.alt"
            width="1200"
            height="675"
            class="blog-post__hero-image"
          >
        </div>

        <!-- eslint-disable vue/no-v-html -->
        <div class="blog-post__content" v-html="sanitizedContent" />
        <!-- eslint-enable vue/no-v-html -->

        <footer class="blog-post__footer">
          <SharedSocialShare :title="post.title" :url="`/blog/${post.slug}`" />
        </footer>
      </article>
    </template>

    <div v-else class="blog-post__not-found">
      <p>Post not found.</p>
      <NuxtLink to="/blog" class="link-underline">Back to blog</NuxtLink>
    </div>
  </main>
</template>

<style scoped lang="scss">
.blog-post {
  max-width: 820px;
  margin: 0 auto;
  padding: clamp(28px, 4vw, 56px) var(--gutter) clamp(48px, 6vw, 88px);

  &__skeleton {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding-top: 40px;
  }

  &__header {
    margin-bottom: clamp(28px, 4vw, 48px);
  }

  &__category {
    font-size: 10px;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--accent);
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(34px, 5vw, 60px);
    margin: 12px 0 0;
    letter-spacing: -0.01em;
    line-height: 1.1;
  }

  &__meta {
    display: flex;
    gap: 16px;
    margin-top: 16px;
    font-size: 12px;
    color: var(--muted);
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  &__hero {
    margin-bottom: clamp(28px, 4vw, 48px);
  }

  &__hero-image {
    width: 100%;
    height: auto;
    display: block;
  }

  &__content {
    font-size: 16px;
    line-height: 1.8;
    color: var(--ink);

    :deep(h2) {
      font-family: var(--font-display);
      font-size: 28px;
      font-weight: 500;
      margin: 48px 0 16px;
    }

    :deep(h3) {
      font-size: 20px;
      font-weight: 600;
      margin: 36px 0 12px;
    }

    :deep(p) {
      margin: 0 0 24px;
    }

    :deep(img) {
      max-width: 100%;
      height: auto;
      margin: 32px 0;
    }

    :deep(blockquote) {
      border-left: 3px solid var(--accent);
      padding-left: 20px;
      margin: 32px 0;
      font-style: italic;
      color: var(--muted);
    }
  }

  &__footer {
    margin-top: 48px;
    padding-top: 24px;
    border-top: 1px solid var(--line);
  }

  &__not-found {
    text-align: center;
    padding: 80px 0;
    color: var(--muted);
  }
}
</style>
