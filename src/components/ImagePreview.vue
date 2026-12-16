<template>
  <div v-if="images.length" class="image-preview">
    <div v-for="(image, index) in displayedImages" :key="image.url" class="image-preview__item">
      <el-image
        :src="image.previewUrl"
        fit="cover"
        :preview-src-list="previewUrls"
        :initial-index="index"
        preview-teleported
      />
      <span v-if="index === 2 && images.length > 3" class="image-preview__more">+{{ images.length - 3 }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type ImageValue = string | { url?: string; path?: string; [key: string]: unknown }

const props = defineProps<{
  value?: ImageValue | ImageValue[]
}>()

function normalize(value: unknown): ImageValue[] {
  if (Array.isArray(value)) return value
  if (typeof value !== 'string') return value ? [value as ImageValue] : []
  try {
    const parsed = JSON.parse(value)
    if (Array.isArray(parsed)) return parsed
  } catch {
    // 普通路径或逗号分隔路径不需要 JSON 解析。
  }
  return value.split(',')
}

const images = computed(() => normalize(props.value)
  .map((item) => typeof item === 'string' ? item : item.url || item.path || '')
  .filter(Boolean)
  .map((url) => ({ url, previewUrl: new URL(url, SQMS.getInstance().defaults.baseURL).href })))
const displayedImages = computed(() => images.value.slice(0, 3))
const previewUrls = computed(() => images.value.map((image) => image.previewUrl))
</script>

<style scoped>
.image-preview {
  display: flex;
  gap: 4px;
  align-items: center;
}
.image-preview__item {
  position: relative;
  width: 32px;
  height: 32px;
  overflow: hidden;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 4px;
  cursor: zoom-in;
}
.image-preview__item :deep(.el-image) {
  display: block;
  width: 100%;
  height: 100%;
}
.image-preview__more {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: #fff;
  background: rgb(0 0 0 / 55%);
  font-size: 12px;
}
</style>
