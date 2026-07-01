<script setup lang="ts">
import type { NormalizedPost } from '~/types/post'

defineProps<{
  post: NormalizedPost
}>()
</script>

<template>
  <NuxtLink
    :to="`/blog/${post.slug}`"
    class="blog-card hover-zoom-trigger"
  >
    <div class="blog-card__image-wrap">
      <img
        v-if="post.featuredImage"
        :src="post.featuredImage.src"
        :alt="post.featuredImage.alt"
        width="600"
        height="375"
        loading="lazy"
        class="blog-card__image hover-zoom"
      >
    </div>
    <div class="blog-card__info">
      <span v-if="post.category" class="blog-card__category">{{ post.category.name }}</span>
      <h2 class="blog-card__title">{{ post.title }}</h2>
      <p class="blog-card__excerpt">{{ post.excerpt }}</p>
      <div class="blog-card__meta">
        <span v-if="post.dateFormatted">{{ post.dateFormatted }}</span>
        <span v-if="post.readingTime">{{ post.readingTime }} min read</span>
      </div>
    </div>
  </NuxtLink>
</template>

<style scoped lang="scss">
.blog-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  text-decoration: none;
  color: inherit;

  &__image-wrap {
    aspect-ratio: 16 / 10;
    overflow: hidden;
    background: var(--sand);
  }

  &__image {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__info {
    display: flex;
    flex-direction: column;
    gap: 8px;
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
    font-size: 22px;
    line-height: 1.2;
    margin: 0;
  }

  &__excerpt {
    font-size: 14px;
    line-height: 1.6;
    color: var(--muted);
    margin: 0;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  &__meta {
    display: flex;
    gap: 12px;
    font-size: 11px;
    color: var(--muted);
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
}
</style>
