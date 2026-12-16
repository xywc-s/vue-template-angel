<template>
  <div class="ep-multi">
    <el-skeleton v-if="loading" :rows="3" animated />
    <template v-else>
      <el-empty
        v-if="!instances.length"
        description="暂无关联对象"
        :image-size="64"
      />
      <el-card
        v-for="inst in instances"
        :key="inst.bizKey"
        class="ep-multi__card"
        shadow="never"
      >
        <template #header>
          <div class="ep-multi__card-head">
            <span class="ep-multi__card-title">{{ inst.title }}</span>
            <span class="ep-multi__card-key">{{ inst.bizKey }}</span>
          </div>
        </template>
        <ExtendPropertyForm
          :ref="(el: any) => (formRefs[inst.bizKey] = el)"
          :type="type"
          :template-code="templateCode"
          :template-fields="sharedFields"
          :dict-options-map="sharedDictMap"
          :disabled="disabled"
          v-model="slotValues[inst.bizKey]"
        />
      </el-card>
    </template>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue'
import ExtendPropertyForm from './ExtendPropertyForm.vue'
import {
  fetchTemplateWithFields,
  needsDict
} from '@/api/property'
import { fetchDictOptionsByCodes } from '@/api/system/dict'
import type {
  ExtendPropertyFieldValue,
  ExtendPropertyInstance,
  ExtendPropertyInstanceValue,
  ExtendPropertyTemplateField,
  ExtendPropertyType
} from '@/api/property'
import type { DictOption } from '@/api/system/dict'

const props = withDefaults(
  defineProps<{
    /** 维度（物料供应商 / 物料制造商 等会出现多份的维度） */
    type: ExtendPropertyType
    /** 由货源清单等推导出的实例列表 */
    instances: ExtendPropertyInstance[]
    /** 指定模板编码（可选） */
    templateCode?: string
    /** 物料质量管理分类：不同类型物料模板不同 */
    materialQualityMajorClass?: string
    /** 查看模式 */
    disabled?: boolean
    /** 加载态：父页面查询货源清单期间置真，显示骨架屏 */
    loading?: boolean
  }>(),
  { templateCode: '', materialQualityMajorClass: '', disabled: false, loading: false }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: ExtendPropertyInstanceValue[]): void
  /** 共享模板加载完成，携带模板编码，供父页面保存使用 */
  (e: 'loaded', templateCode?: string): void
}>()

/** 以 bizKey 为键收集各实例的字段值，父页面始终持有响应式最新值 */
const slotValues = reactive<Record<string, ExtendPropertyFieldValue[]>>({})
const formRefs = ref<Record<string, InstanceType<typeof ExtendPropertyForm>>>({})
/** 初始化为 true：先显示骨架屏，待共享模板加载完成（sharedFields 就绪）后再挂载子表单，避免子表单各自重复请求 */
const loading = ref(true)

/** 多实例共享同一模板：只拉一次模板+字段+字典，下传给每个实例，避免重复请求 */
const sharedFields = ref<ExtendPropertyTemplateField[]>([])
const sharedDictMap = reactive<Record<string, DictOption[]>>({})

watch(
  () => props.instances,
  (list) => {
    list.forEach((inst) => {
      slotValues[inst.bizKey] = inst.echo ? [...inst.echo] : []
    })
  },
  { immediate: true, deep: false }
)

/** 任一实例值变化 → 聚合抛出 */
watch(
  slotValues,
  () => {
    emit(
      'update:modelValue',
      props.instances.map((inst) => ({
        bizKey: inst.bizKey,
        fields: slotValues[inst.bizKey] || []
      }))
    )
  },
  { deep: true }
)

/** 按维度只加载一次模板+字段+字典选项，供所有实例共享 */
async function loadSharedTemplate() {
  loading.value = true
  try {
    const isMaterialDimension = ['物料', '物料供应商', '物料制造商'].includes(props.type)
    if (isMaterialDimension && !props.materialQualityMajorClass) {
      sharedFields.value = []
      emit('loaded', undefined)
      return
    }
    const { template, fields } = await fetchTemplateWithFields({
      type: props.type,
      code: props.templateCode || undefined,
      materialQualityMajorClass: props.materialQualityMajorClass || undefined
    })
    if (!template?.id) {
      sharedFields.value = []
      emit('loaded', undefined)
      return
    }
    sharedFields.value = fields.slice().sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))

    const codes = Array.from(
      new Set(
        fields
          .filter((f) => needsDict(f.componentType) && f.config)
          .map((f) => f.config!.trim())
      )
    )
    Object.keys(sharedDictMap).forEach((k) => delete sharedDictMap[k])
    Object.assign(sharedDictMap, codes.length ? await fetchDictOptionsByCodes(codes) : {})

    emit('loaded', template.code)
  } finally {
    loading.value = false
  }
}

onMounted(loadSharedTemplate)

function getValue(): ExtendPropertyInstanceValue[] {
  return props.instances.map((inst) => ({
    bizKey: inst.bizKey,
    fields: slotValues[inst.bizKey] || [],
    ext: inst.ext
  }))
}

async function validate(): Promise<boolean> {
  const results = await Promise.all(
    Object.values(formRefs.value).map((form) => form?.validate() ?? true)
  )
  return results.every(Boolean)
}

/** loading 由父页面在查询货源清单期间传入，控制骨架屏 */
function setLoading(value: boolean) {
  loading.value = value
}

defineExpose({ getValue, validate, setLoading, loading })
</script>

<style scoped lang="scss">
.ep-multi {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.ep-multi__card {
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 12px;
}
.ep-multi__card-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
}
.ep-multi__card-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}
.ep-multi__card-key {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  font-family: var(--el-font-family-mono, monospace);
}
</style>
