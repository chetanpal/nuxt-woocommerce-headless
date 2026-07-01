<script setup lang="ts">
const props = defineProps<{
  title: string
  url: string
}>()

function shareNative() {
  if (navigator.share) {
    navigator.share({ title: props.title, url: props.url })
  }
}

const twitterUrl = computed(() =>
  `https://twitter.com/intent/tweet?text=${encodeURIComponent(props.title)}&url=${encodeURIComponent(props.url)}`,
)

const pinterestUrl = computed(() =>
  `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(props.url)}&description=${encodeURIComponent(props.title)}`,
)

const hasNativeShare = ref(false)

onMounted(() => {
  hasNativeShare.value = !!navigator.share
})
</script>

<template>
  <div class="social-share">
    <span class="social-share__label">Share</span>
    <button
      v-if="hasNativeShare"
      class="social-share__btn"
      aria-label="Share"
      @click="shareNative"
    >
      Share
    </button>
    <a
      :href="twitterUrl"
      target="_blank"
      rel="noopener noreferrer"
      class="social-share__btn"
      aria-label="Share on Twitter"
    >
      Twitter
    </a>
    <a
      :href="pinterestUrl"
      target="_blank"
      rel="noopener noreferrer"
      class="social-share__btn"
      aria-label="Share on Pinterest"
    >
      Pinterest
    </a>
  </div>
</template>

<style scoped lang="scss">
.social-share {
  display: flex;
  align-items: center;
  gap: 12px;

  &__label {
    font-size: 11px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--muted);
  }

  &__btn {
    font-family: var(--font-body);
    font-size: 12px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink);
    background: none;
    border: 1px solid var(--line);
    padding: 7px 14px;
    cursor: pointer;
    transition: all var(--duration-fast) ease;

    &:hover {
      border-color: var(--ink);
    }
  }
}
</style>
