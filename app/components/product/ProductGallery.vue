<script setup lang="ts">
const props = defineProps<{
  images: { src: string; alt: string }[]
}>()

const activeIndex = ref(0)

// Reset index if images change (e.g. variant switch)
watch(() => props.images, () => {
  activeIndex.value = 0
})

const activeImage = computed(() => {
  const idx = Math.min(activeIndex.value, props.images.length - 1)
  return props.images[idx] || { src: '', alt: 'Product' }
})

function selectImage(index: number) {
  activeIndex.value = index
}
</script>

<template>
  <div class="gallery">
    <div class="gallery__main">
      <img
        v-if="activeImage.src"
        :src="activeImage.src"
        :alt="activeImage.alt"
        class="gallery__main-image"
      />
      <div v-else class="gallery__placeholder">
        <span>No image available</span>
      </div>
    </div>

    <div v-if="images.length > 1" class="gallery__thumbs" role="list" aria-label="Product images">
      <button
        v-for="(image, index) in images"
        :key="index"
        class="gallery__thumb"
        :class="{ 'gallery__thumb--active': index === activeIndex }"
        :aria-label="`View image ${index + 1}`"
        :aria-pressed="index === activeIndex"
        role="listitem"
        @click="selectImage(index)"
      >
        <img :src="image.src" :alt="image.alt" class="gallery__thumb-image" />
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.gallery {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.gallery__main {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  background: var(--card);
}

.gallery__main-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.gallery__placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
}

.gallery__thumbs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.gallery__thumb {
  width: 72px;
  height: 90px;
  padding: 0;
  border: 2px solid transparent;
  background: var(--card);
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.2s ease;
  flex-shrink: 0;

  &:hover {
    border-color: var(--muted);
  }

  &--active {
    border-color: var(--ink);
  }
}

.gallery__thumb-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
</style>
