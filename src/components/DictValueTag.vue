<template>
  <span v-if="displayItems.length" class="dict-value-tag" :class="`dict-value-tag--${mode}`">
    <template v-for="item in displayItems" :key="`${item.value}`">
      <el-tag
        v-if="mode === 'tag'"
        class="dict-value-tag__item"
        :color="getItemColor(item)"
        :effect="effect"
        :size="size"
      >
        {{ item.label }}
      </el-tag>
      <span
        v-else-if="mode === 'circle'"
        class="dict-value-tag__circle"
        :style="{ background: getItemColor(item) || fallbackCircleColor }"
      >
        {{ item.label }}
      </span>
      <span v-else class="dict-value-tag__text">{{ item.label }}</span>
    </template>
  </span>
  <span v-else class="dict-value-tag__empty">{{ emptyText }}</span>
</template>

<script lang="ts">
import { computed, ref, watch } from 'vue'
import { fetchDictOptionsByCode, type DictOption } from '@/api/system/dict'

const dictOptionsCache = new Map<string, Promise<DictOption[]> | DictOption[]>()
</script>

<script setup lang="ts">
type DictValue = string | number | Array<string | number> | null | undefined
type DictValueMode = 'tag' | 'circle' | 'text'
type TagSize = 'large' | 'default' | 'small'
type TagEffect = 'dark' | 'light' | 'plain'

interface DisplayItem {
  value: string | number
  label: string
  option?: DictOption
}

const props = withDefaults(
  defineProps<{
    value?: DictValue
    dictCode?: string
    options?: DictOption[]
    stringToNumber?: boolean
    separator?: string
    emptyText?: string
    mode?: DictValueMode
    showColor?: boolean
    fallbackToValue?: boolean
    fallbackCircleColor?: string
    size?: TagSize
    effect?: TagEffect
  }>(),
  {
    options: () => [],
    stringToNumber: false,
    separator: ',',
    emptyText: '-',
    mode: 'tag',
    showColor: true,
    fallbackToValue: true,
    fallbackCircleColor: 'var(--el-fill-color-dark)',
    size: 'small',
    effect: 'dark'
  }
)

const dictOptions = ref<DictOption[]>([])

const normalizedValues = computed<Array<string | number>>(() => normalizeValues(props.value))

const displayItems = computed<DisplayItem[]>(() => {
  return normalizedValues.value
    .map((value) => {
      const option = findOption(value)
      if (!option && !props.fallbackToValue) return undefined

      return {
        value,
        label: option?.label ?? String(value),
        option
      }
    })
    .filter((item): item is DisplayItem => Boolean(item))
})

watch(
  () => [props.dictCode, props.stringToNumber, props.options] as const,
  () => {
    loadOptions()
  },
  { immediate: true }
)

async function loadOptions() {
  if (!props.dictCode) {
    dictOptions.value = props.options
    return
  }

  dictOptions.value = await fetchCachedDictOptions(props.dictCode, props.stringToNumber)
}

async function fetchCachedDictOptions(dictCode: string, stringToNumber: boolean) {
  const cacheKey = `${dictCode}:${stringToNumber ? 'number' : 'string'}`
  const cachedOptions = dictOptionsCache.get(cacheKey)

  if (cachedOptions) {
    return cachedOptions instanceof Promise ? cachedOptions : cachedOptions.slice()
  }

  const request = fetchDictOptionsByCode(dictCode, stringToNumber)
    .then((options) => {
      dictOptionsCache.set(cacheKey, options)
      return options.slice()
    })
    .catch((error) => {
      dictOptionsCache.delete(cacheKey)
      throw error
    })

  dictOptionsCache.set(cacheKey, request)
  return request
}

function normalizeValues(value: DictValue) {
  if (Array.isArray(value)) {
    return value.filter((item) => item !== '' && item != null).map(normalizeValueType)
  }
  if (value === '' || value == null) return []

  if (typeof value === 'string' && value.includes(props.separator)) {
    return value
      .split(props.separator)
      .map((item) => item.trim())
      .filter(Boolean)
      .map(normalizeValueType)
  }

  return [normalizeValueType(value)]
}

function normalizeValueType(value: string | number) {
  if (!props.stringToNumber) return value
  const numberValue = Number(value)
  return Number.isNaN(numberValue) ? value : numberValue
}

function findOption(value: string | number) {
  return dictOptions.value.find((item) => item.value === value || String(item.value) === String(value))
}

function getItemColor(item: DisplayItem) {
  if (!props.showColor) return undefined
  return item.option?.color
}
</script>

<style scoped lang="scss">
.dict-value-tag {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  min-width: 0;
  gap: 4px;
  vertical-align: middle;
}

.dict-value-tag__item {
  max-width: 100%;
  border-color: transparent;
}

.dict-value-tag__circle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  flex: 0 0 auto;
  border-radius: 50%;
  color: #fff;
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
}

.dict-value-tag__text,
.dict-value-tag__empty {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: middle;
  white-space: nowrap;
}

.dict-value-tag__empty {
  color: var(--el-text-color-placeholder);
}
</style>
