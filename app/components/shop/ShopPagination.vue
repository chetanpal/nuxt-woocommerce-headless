<script setup lang="ts">
const props = defineProps<{
  currentPage: number
  totalPages: number
  basePath?: string
}>()

const emit = defineEmits<{
  changePage: [page: number]
}>()

const route = useRoute()

function pageHref(page: number): string {
  const base = props.basePath || route.path
  const query = { ...route.query }
  if (page > 1) {
    query.page = String(page)
  }
  else {
    delete query.page
  }
  const qs = new URLSearchParams(query as Record<string, string>).toString()
  return qs ? `${base}?${qs}` : base
}

function go(page: number) {
  if (page < 1 || page > props.totalPages) return
  emit('changePage', page)
}

// Windowed page range with ellipsis: always show first, last, and up to 2 around current
const pageItems = computed(() => {
  const total = props.totalPages
  const current = props.currentPage
  const items: (number | 'ellipsis')[] = []

  if (total <= 7) {
    for (let i = 1; i <= total; i++) items.push(i)
    return items
  }

  items.push(1)

  if (current > 3) items.push('ellipsis')

  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  for (let i = start; i <= end; i++) items.push(i)

  if (current < total - 2) items.push('ellipsis')

  items.push(total)
  return items
})
</script>

<template>
  <nav class="pagination" aria-label="Pagination">
    <NuxtLink
      v-if="currentPage > 1"
      :to="pageHref(currentPage - 1)"
      class="pagination__arrow"
      aria-label="Previous page"
      @click.prevent="go(currentPage - 1)"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M10 13L5 8l5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </NuxtLink>
    <span
      v-else
      class="pagination__arrow pagination__arrow--disabled"
      aria-disabled="true"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M10 13L5 8l5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </span>

    <template v-for="(item, idx) in pageItems" :key="idx">
      <span v-if="item === 'ellipsis'" class="pagination__ellipsis">…</span>
      <NuxtLink
        v-else-if="item !== currentPage"
        :to="pageHref(item)"
        class="pagination__page"
        :aria-label="`Page ${item}`"
        @click.prevent="go(item)"
      >
        {{ item }}
      </NuxtLink>
      <span
        v-else
        class="pagination__page pagination__page--active"
        aria-current="page"
        :aria-label="`Page ${item}`"
      >
        {{ item }}
      </span>
    </template>

    <NuxtLink
      v-if="currentPage < totalPages"
      :to="pageHref(currentPage + 1)"
      class="pagination__arrow"
      aria-label="Next page"
      @click.prevent="go(currentPage + 1)"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </NuxtLink>
    <span
      v-else
      class="pagination__arrow pagination__arrow--disabled"
      aria-disabled="true"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </span>
  </nav>
</template>

<style scoped lang="scss">
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: clamp(32px, 5vw, 56px);
}

%page-base {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
  text-decoration: none;
  color: var(--ink);
}

.pagination__arrow {
  @extend %page-base;
  background: transparent;
  border: 1px solid var(--line);

  &:hover {
    border-color: var(--ink);
  }

  &--disabled {
    opacity: 0.3;
    cursor: not-allowed;
    pointer-events: none;
  }
}

.pagination__page {
  @extend %page-base;
  background: transparent;
  border: 1px solid var(--line);

  &:hover {
    border-color: var(--ink);
  }

  &--active {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--paper);
    cursor: default;
  }
}

.pagination__ellipsis {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 42px;
  font-size: 14px;
  color: var(--muted);
  cursor: default;
}
</style>
