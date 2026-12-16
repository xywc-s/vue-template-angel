<template>
  <el-select
    v-if="componentType === 'select'"
    v-model="innerValue"
    class="dict-select-tag"
    :clearable="clearable"
    :disabled="disabled"
    :filterable="filterable"
    :loading="loading"
    :multiple="multiple"
    :placeholder="placeholderText"
    :style="style"
    @change="handleChange"
  >
    <el-option
      v-for="item in dictOptions"
      :key="`${item.value}`"
      :disabled="isOptionDisabled(item)"
      :label="item.label"
      :value="item.value"
    >
      <span class="dict-option">
        <span
          v-if="showColor && item.color"
          class="dict-option__color"
          :style="{ backgroundColor: item.color }"
        ></span>
        <span>{{ item.label }}</span>
      </span>
    </el-option>
  </el-select>

  <el-radio-group
    v-else-if="componentType === 'radio'"
    v-model="innerValue"
    class="dict-select-tag dict-select-tag--group"
    :disabled="disabled"
    @change="handleChange"
  >
    <el-radio
      v-for="item in dictOptions"
      :key="`${item.value}`"
      :disabled="isOptionDisabled(item)"
      :value="item.value"
    >
      <span class="dict-option">
        <span
          v-if="showColor && item.color"
          class="dict-option__color"
          :style="{ backgroundColor: item.color }"
        ></span>
        <span>{{ item.label }}</span>
      </span>
    </el-radio>
  </el-radio-group>

  <el-checkbox-group
    v-else
    v-model="checkboxValue"
    class="dict-select-tag dict-select-tag--group"
    :disabled="disabled"
    @change="handleCheckboxChange"
  >
    <el-checkbox
      v-for="item in dictOptions"
      :key="`${item.value}`"
      :disabled="isOptionDisabled(item)"
      :value="item.value"
    >
      <span class="dict-option">
        <span
          v-if="showColor && item.color"
          class="dict-option__color"
          :style="{ backgroundColor: item.color }"
        ></span>
        <span>{{ item.label }}</span>
      </span>
    </el-checkbox>
  </el-checkbox-group>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { fetchDictOptionsByCode } from '@/api/system/dict'
import type { DictOption } from '@/api/system/dict'

type DictComponentType = 'select' | 'radio' | 'checkbox'
type DictValue = string | number | Array<string | number> | null | undefined

const props = withDefaults(
  defineProps<{
    modelValue?: DictValue
    dictCode?: string
    type?: DictComponentType | 'list'
    multiple?: boolean
    options?: DictOption[]
    placeholder?: string
    disabled?: boolean
    clearable?: boolean
    filterable?: boolean
    stringToNumber?: boolean
    showColor?: boolean
    style?: string | Record<string, string | number>
  }>(),
  {
    type: 'select',
    multiple: false,
    options: () => [],
    placeholder: '',
    disabled: false,
    clearable: true,
    filterable: true,
    stringToNumber: false,
    showColor: false
  }
)

const emit = defineEmits<{
  (event: 'update:modelValue', value: DictValue): void
  (event: 'change', value: DictValue, option?: DictOption | DictOption[]): void
  (event: 'options-change', options: DictOption[]): void
}>()

const loading = ref(false)
const dictOptions = ref<DictOption[]>([])

const componentType = computed<DictComponentType>(() => {
  if (!props.type || props.type === 'list') return 'select'
  return props.type
})

const placeholderText = computed(() => {
  if (props.placeholder) return props.placeholder
  return props.multiple ? '请选择（可多选）' : '请选择'
})

const innerValue = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', normalizeSelectValue(value))
})

const checkboxValue = computed<Array<string | number>>({
  get: () => (Array.isArray(props.modelValue) ? props.modelValue : []),
  set: (value) => emit('update:modelValue', value)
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
    emit('options-change', dictOptions.value)
    return
  }

  loading.value = true
  try {
    dictOptions.value = await fetchDictOptionsByCode(props.dictCode, props.stringToNumber)
    emit('options-change', dictOptions.value)
  } finally {
    loading.value = false
  }
}

function normalizeSelectValue(value: DictValue) {
  if (!props.multiple) return value
  if (Array.isArray(value)) return value
  if (value === '' || value == null) return []
  return [value]
}

function handleChange(value: DictValue) {
  const normalizedValue = normalizeSelectValue(value)
  emit('update:modelValue', normalizedValue)
  emit('change', normalizedValue, findSelectedOptions(normalizedValue))
}

function handleCheckboxChange(value: Array<string | number>) {
  emit('update:modelValue', value)
  emit('change', value, findSelectedOptions(value))
}

function findSelectedOptions(value: DictValue) {
  if (Array.isArray(value)) {
    return dictOptions.value.filter((item) => value.includes(item.value))
  }
  return dictOptions.value.find((item) => item.value === value)
}

function isOptionDisabled(item: DictOption) {
  return item.raw?.status === '停用'
}
</script>

<style scoped lang="scss">
.dict-select-tag {
  width: 100%;
}

.dict-select-tag--group {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 8px 16px;
}

.dict-option {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  gap: 6px;
}

.dict-option__color {
  width: 10px;
  height: 10px;
  flex: 0 0 auto;
  border: 1px solid var(--el-border-color);
  border-radius: 50%;
}
</style>
