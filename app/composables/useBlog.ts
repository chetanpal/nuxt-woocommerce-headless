// Blog composable — fetch posts, categories, tags from WordPress REST API.

import type { NormalizedPost, PostsQueryParams, BlogPost, WpCategory, WpTag, WpMedia, WpAuthor } from '~/types/post'

export function useBlogPosts(params?: Ref<PostsQueryParams> | PostsQueryParams) {
  const resolvedParams = isRef(params) ? params : ref(params || {})

  const { data, pending, error, refresh } = useWpApi<NormalizedPost[]>(
    '/posts',
    {
      key: computed(() => `blog-posts-${JSON.stringify(resolvedParams.value)}`).value,
      params: resolvedParams.value as Record<string, string | number | boolean | undefined>,
    },
  )

  return {
    posts: data,
    isLoading: pending,
    error,
    refresh,
  }
}

export function useBlogPost(slug: string) {
  const { data, pending, error } = useWpApi<NormalizedPost>(
    `/posts/${slug}`,
    { key: `blog-post-${slug}` },
  )

  return {
    post: data,
    isLoading: pending,
    error,
  }
}

export function useBlogCategories() {
  const { data, pending, error } = useWpApi<WpCategory[]>(
    '/categories',
    { key: 'blog-categories' },
  )

  return {
    categories: data,
    isLoading: pending,
    error,
  }
}

// Estimate reading time from word count
export function estimateReadingTime(content: string): number {
  const wordCount = content.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(wordCount / 200))
}
