<template>
  <div class="ep-form">
    <el-skeleton v-if="loading" :rows="4" animated />
    <template v-else>
      <el-empty v-if="!fields.length" description="该维度尚未配置扩展属性模板" :image-size="72" />
      <el-form
        v-else
        ref="formRef"
        :model="values"
        :rules="rules"
        label-width="128px"
        :disabled="disabled"
        class="ep-form__body"
      >
        <div class="ep-form__grid">
          <template v-for="field in fields" :key="field.fieldCode">
            <!-- 普通字段：无过期提醒 -->
            <el-form-item
              v-if="!hasRemind(field)"
              class="ep-form__item"
              :label="field.fieldName"
              :prop="field.fieldCode"
              :required="field.required"
            >
              <template #label>
                <span class="ep-form__label">
                  {{ field.fieldName }}
                  <span
                    v-if="field.remark"
                    class="ep-form__hint"
                    tabindex="0"
                    role="button"
                    :aria-label="`${field.fieldName}字段说明`"
                    :data-field-code="field.fieldCode"
                    @mouseenter="onHintEnter($event, field)"
                    @mouseleave="onHintLeave"
                    @focus="onHintEnter($event, field)"
                    @blur="onHintLeave"
                  >
                    ?
                  </span>
                </span>
              </template>
              <ExtendPropertyFieldRenderer
                :model-value="values[field.fieldCode]"
                :field="field"
                :disabled="disabled"
                :dict-options="field.config ? epOptionsMap[field.config] : undefined"
                @update:model-value="(value: unknown) => setFieldValue(field, value)"
              />
            </el-form-item>

            <!-- 带过期提醒的字段组：字段值 + 过期日期 + 提醒日期，三列布局 -->
            <el-form-item
              v-else
              class="ep-form__item ep-form__item--group"
              :label="field.fieldName"
              :prop="field.fieldCode"
              :required="field.required"
            >
              <template #label>
                <span class="ep-form__label">
                  {{ field.fieldName }}
                  <span
                    v-if="field.remark"
                    class="ep-form__hint"
                    tabindex="0"
                    role="button"
                    :aria-label="`${field.fieldName}字段说明`"
                    :data-field-code="field.fieldCode"
                    @mouseenter="onHintEnter($event, field)"
                    @mouseleave="onHintLeave"
                    @focus="onHintEnter($event, field)"
                    @blur="onHintLeave"
                  >
                    ?
                  </span>
                </span>
              </template>
              <div class="ep-form__field-group">
                <el-row :gutter="12">
                  <el-col :span="8">
                    <div class="ep-form__sub-label">{{ field.fieldName }}</div>
                    <ExtendPropertyFieldRenderer
                      :model-value="values[field.fieldCode]"
                      :field="field"
                      :disabled="disabled"
                      :dict-options="field.config ? epOptionsMap[field.config] : undefined"
                      @update:model-value="(value: unknown) => setFieldValue(field, value)"
                    />
                  </el-col>
                  <el-col :span="8">
                    <div class="ep-form__sub-label">过期日期</div>
                    <el-date-picker
                      :model-value="remindDateValue(field, 'expiredDate')"
                      type="date"
                      value-format="YYYY-MM-DD"
                      placeholder="请选择过期日期"
                      :disabled="disabled"
                      class="w-full"
                      @update:model-value="(v: unknown) => setRemindDate(field, 'expiredDate', v)"
                    />
                  </el-col>
                  <el-col :span="8">
                    <div class="ep-form__sub-label">
                      提醒日期
                      <span class="ep-form__auto-tag">自动</span>
                    </div>
                    <el-date-picker
                      :model-value="remindDateValue(field, 'remindDate')"
                      type="date"
                      value-format="YYYY-MM-DD"
                      placeholder="过期日期-提前天数自动计算"
                      disabled
                      class="w-full"
                    />
                  </el-col>
                </el-row>
              </div>
            </el-form-item>
          </template>
        </div>
      </el-form>
    </template>

    <!-- 固定定位气泡：脱离 el-form-item / el-card / el-drawer 的 overflow 裁剪链 -->
    <Teleport to="body">
      <div
        v-if="tooltip.visible"
        class="ep-form__bubble"
        :class="{ 'ep-form__bubble--visible': tooltip.visible }"
        :style="{ top: tooltip.top + 'px', left: tooltip.left + 'px' }"
      >
        {{ tooltip.text }}
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import ExtendPropertyFieldRenderer from '@@/property/components/ExtendPropertyFieldRenderer.vue'
import { fetchDictOptionsByCodes } from '@/api/system/dict'
import {
  deserializeExtendValue,
  fetchTemplateWithFields,
  isArrayField,
  needsDict,
  serializeExtendValue
} from '@/api/property'
import type {
  ExtendPropertyFieldValue,
  ExtendPropertyTemplateField,
  ExtendPropertyType
} from '@/api/property'
import type { DictOption } from '@/api/system/dict'
import type { FormInstance, FormRules } from 'element-plus'

const props = withDefaults(
  defineProps<{
    /** 维度：物料 / 物料供应商 / 物料制造商 / 供应商 / 制造商 */
    type: ExtendPropertyType
    /** 指定模板编码；不传则取该维度下「启用」的第一份模板 */
    templateCode?: string
    /** 物料质量管理分类：不同类型物料模板不同，查询模板时需带上此分类过滤 */
    materialQualityMajorClass?: string
    /** 回显 + 双向绑定：之前填写的内容（字段数组） */
    modelValue?: ExtendPropertyFieldValue[]
    /** 查看模式 */
    disabled?: boolean
    /** 父组件预加载并下传的字段列表（如多实例共享同一模板），提供后组件内不再查模板+字段 */
    templateFields?: ExtendPropertyTemplateField[]
    /** 父组件预取的字典选项（dictCode → options），提供后组件内不再逐字段/批量查字典 */
    dictOptionsMap?: Record<string, DictOption[]>
  }>(),
  {
    templateCode: '',
    materialQualityMajorClass: '',
    modelValue: () => [],
    disabled: false,
    templateFields: () => [],
    dictOptionsMap: () => ({})
  }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: ExtendPropertyFieldValue[]): void
  (e: 'loaded', fields: ExtendPropertyTemplateField[], templateCode?: string): void
}>()

/** 固定定位提示气泡状态：脱离 overflow 裁剪链，渲染到 body */
const tooltip = reactive({
  visible: false,
  text: '',
  top: 0,
  left: 0
})
/** 气泡尺寸常量：与 CSS 中 min-width / max-width 对应，用于溢出校正 */
const BUBBLE_HALF_W = 130
const BUBBLE_HEIGHT = 40

function onHintEnter(e: MouseEvent | FocusEvent, field: ExtendPropertyTemplateField) {
  if (!field.remark) return
  const target = e.currentTarget as HTMLElement
  const rect = target.getBoundingClientRect()
  tooltip.text = field.remark
  // 水平居中于图标，但保持在视口内
  let left = rect.left + rect.width / 2 - BUBBLE_HALF_W
  if (left < 8) left = 8
  if (left + BUBBLE_HALF_W * 2 > window.innerWidth - 8) {
    left = window.innerWidth - BUBBLE_HALF_W * 2 - 8
  }
  tooltip.left = left
  tooltip.top = rect.top - BUBBLE_HEIGHT - 4
  tooltip.visible = true
}

function onHintLeave() {
  tooltip.visible = false
}

/** 窗口尺寸变化时关闭提示，避免气泡漂移 */
let resizeTimer: ReturnType<typeof setTimeout> | null = null

function onWindowResize() {
  if (!tooltip.visible) return
  if (resizeTimer) clearTimeout(resizeTimer)
  resizeTimer = setTimeout(() => {
    tooltip.visible = false
  }, 150)
}

onMounted(() => window.addEventListener('resize', onWindowResize))
onBeforeUnmount(() => window.removeEventListener('resize', onWindowResize))

const fields = ref<ExtendPropertyTemplateField[]>([])
const values = reactive<Record<string, unknown>>({})
/** 预取的字典选项：dictCode → DictOption[]，渲染时按字段 config 下传，避免逐字段请求 */
const epOptionsMap = reactive<Record<string, DictOption[]>>({})
const loading = ref(false)
const formRef = ref<FormInstance>()
/** 上次对外 emit 的序列化结果，用于区分「父组件外部回灌」与「用户编辑回写」，避免输入回环 */
const lastEmitted = ref('')
/** 回显行 id：fieldCode → 已存数据行 id，保存时用于区分 update / insert */
const rowIds = reactive<Record<string, string>>({})

/** 判断模板字段是否配置了过期提前提醒 */
function hasRemind(field: ExtendPropertyTemplateField): boolean {
  return (field.remindAdvanceDays ?? 0) > 0
}

/** 填写了需提醒字段但未选过期日期时，默认有效期为一年。 */
function setFieldValue(field: ExtendPropertyTemplateField, value: unknown) {
  values[field.fieldCode] = value
  setDefaultExpiredDate(field)
}

/** 已有回显值或用户填写值均复用同一默认过期日期规则。 */
function setDefaultExpiredDate(field: ExtendPropertyTemplateField) {
  const value = values[field.fieldCode]
  if (
    !hasRemind(field) ||
    value === '' ||
    value === null ||
    value === undefined ||
    (Array.isArray(value) && !value.length) ||
    remindDateValue(field, 'expiredDate')
  ) return

  const expired = new Date()
  expired.setFullYear(expired.getFullYear() + 1)
  setRemindDate(
    field,
    'expiredDate',
    `${expired.getFullYear()}-${String(expired.getMonth() + 1).padStart(2, '0')}-${String(expired.getDate()).padStart(2, '0')}`
  )
}

/** 读取 remind 日期值（expiredDate / remindDate），内部用 _ 前缀键存储 */
function remindDateValue(field: ExtendPropertyTemplateField, key: 'expiredDate' | 'remindDate'): string {
  return (values[`_${key}_${field.fieldCode}`] as string) || ''
}

/** 写入 remind 日期值，同时触发响应式更新。
 *  过期日期变更时自动计算提醒日期 = 过期日期 - 提前提醒天数；
 *  清空过期日期时同步清空提醒日期。 */
function setRemindDate(field: ExtendPropertyTemplateField, key: 'expiredDate' | 'remindDate', val: unknown) {
  const strVal = (val as string) || ''
  values[`_${key}_${field.fieldCode}`] = strVal

  if (key === 'expiredDate' && hasRemind(field)) {
    if (strVal) {
      const days = field.remindAdvanceDays ?? 0
      if (days > 0) {
        const expired = new Date(strVal)
        if (!isNaN(expired.getTime())) {
          expired.setDate(expired.getDate() - days)
          const y = expired.getFullYear()
          const m = String(expired.getMonth() + 1).padStart(2, '0')
          const d = String(expired.getDate()).padStart(2, '0')
          values[`_remindDate_${field.fieldCode}`] = `${y}-${m}-${d}`
        }
      }
    } else {
      // 清空过期日期 → 同步清空提醒日期
      values[`_remindDate_${field.fieldCode}`] = ''
    }
  }
}

/** 初始化 remind 日期值（确保响应式 key 存在） */
function initRemindDates(field: ExtendPropertyTemplateField) {
  if (hasRemind(field)) {
    if (!(`_expiredDate_${field.fieldCode}` in values)) {
      values[`_expiredDate_${field.fieldCode}`] = ''
    }
    if (!(`_remindDate_${field.fieldCode}` in values)) {
      values[`_remindDate_${field.fieldCode}`] = ''
    }
  }
}

function applyEcho(echo?: ExtendPropertyFieldValue[]) {
  fields.value.forEach((field) => {
    const matched = (echo || []).find((v) => v.fieldCode === field.fieldCode)
    if (matched) {
      values[field.fieldCode] = deserializeExtendValue(field, matched.value)
      if (matched.id) rowIds[field.fieldCode] = matched.id
      // 回显过期/提醒日期
      if (hasRemind(field)) {
        values[`_expiredDate_${field.fieldCode}`] = matched.expiredDate || ''
        values[`_remindDate_${field.fieldCode}`] = matched.remindDate || ''
      }
    } else if (field.defaultValue) {
      values[field.fieldCode] = deserializeExtendValue(field, field.defaultValue)
    } else {
      values[field.fieldCode] = isArrayField(field) ? [] : ''
    }
    // 确保 remind 日期键存在
    initRemindDates(field)
    setDefaultExpiredDate(field)
  })
}

function buildValues(): ExtendPropertyFieldValue[] {
  return fields.value.map((field) => {
    const item: ExtendPropertyFieldValue = {
      id: rowIds[field.fieldCode],
      fieldCode: field.fieldCode,
      fieldName: field.fieldName,
      componentType: field.componentType,
      sortOrder: field.sortOrder || 0,
      value: serializeExtendValue(field, values[field.fieldCode])
    }
    if (hasRemind(field)) {
      item.expiredDate = (values[`_expiredDate_${field.fieldCode}`] as string) || undefined
      item.remindDate = (values[`_remindDate_${field.fieldCode}`] as string) || undefined
    }
    return item
  })
}

async function loadTemplate() {
  loading.value = true
  try {
    let list: ExtendPropertyTemplateField[]
    let templateCode: string | undefined

    // 父组件已下传字段（多实例共享模板场景）：跳过模板+字段查询
    if (props.templateFields?.length) {
      list = props.templateFields.slice().sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
    } else {
      const isMaterialDimension = ['物料', '物料供应商', '物料制造商'].includes(props.type)
      if (isMaterialDimension && !props.materialQualityMajorClass) {
        fields.value = []
        Object.keys(epOptionsMap).forEach((k) => delete epOptionsMap[k])
        emit('loaded', [], undefined)
        return
      }
      const { template, fields: rawFields } = await fetchTemplateWithFields({
        type: props.type,
        code: props.templateCode || undefined,
        materialQualityMajorClass: props.materialQualityMajorClass || undefined
      })
      if (!template?.id) {
        fields.value = []
        Object.keys(epOptionsMap).forEach((k) => delete epOptionsMap[k])
        emit('loaded', [], undefined)
        return
      }
      list = rawFields.slice().sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
      templateCode = template.code
    }
    fields.value = list

    // 父组件已预取字典选项：直接使用；否则一次性批量预取
    if (props.dictOptionsMap && Object.keys(props.dictOptionsMap).length) {
      Object.assign(epOptionsMap, props.dictOptionsMap)
    } else {
      const codes = Array.from(
        new Set(
          list.filter((f) => needsDict(f.componentType) && f.config).map((f) => f.config!.trim())
        )
      )
      const fetched = codes.length ? await fetchDictOptionsByCodes(codes) : {}
      Object.assign(epOptionsMap, fetched)
    }

    applyEcho(props.modelValue)
    lastEmitted.value = JSON.stringify(buildValues())
    emit('loaded', list, templateCode)
  } finally {
    loading.value = false
  }
}

/** 父组件外部改变 modelValue（如异步回显加载完成）时，重新灌入内部值 */
watch(
  () => props.modelValue,
  (val) => {
    if (JSON.stringify(val || []) !== lastEmitted.value) applyEcho(val)
  },
  { deep: true }
)

/** 任意字段变化 → 序列化整份 → 双向抛出 */
watch(
  values,
  () => {
    const out = buildValues()
    lastEmitted.value = JSON.stringify(out)
    emit('update:modelValue', out)
  },
  { deep: true }
)

const rules = computed<FormRules>(() => {
  const result: FormRules = {}
  fields.value.forEach((field) => {
    if (!field.required) return
    result[field.fieldCode] = [
      {
        validator: (_rule, _value, callback) => {
          const current = values[field.fieldCode]
          const empty = Array.isArray(current) ? current.length === 0 : !current
          empty ? callback(new Error(`请填写${field.fieldName}`)) : callback()
        },
        trigger: ['change', 'blur']
      }
    ]
  })
  return result
})

/** 主动快照（不依赖 v-model 也能拿到当前值） */
function getValue(): ExtendPropertyFieldValue[] {
  return buildValues()
}

async function validate(): Promise<boolean> {
  if (!fields.value.length) return true
  try {
    await formRef.value?.validate()
    return true
  } catch {
    return false
  }
}

function reset() {
  fields.value.forEach((field) => {
    values[field.fieldCode] = field.defaultValue
      ? deserializeExtendValue(field, field.defaultValue)
      : isArrayField(field)
        ? []
        : ''
    // 清除 remind 日期
    if (hasRemind(field)) {
      values[`_expiredDate_${field.fieldCode}`] = ''
      values[`_remindDate_${field.fieldCode}`] = ''
    }
  })
  lastEmitted.value = JSON.stringify(buildValues())
  emit('update:modelValue', buildValues())
}

defineExpose({ getValue, validate, reset, reload: loadTemplate })

onMounted(loadTemplate)
</script>

<style scoped lang="scss">
.ep-form {
  width: 100%;
}
.ep-form__body {
  padding-top: 4px;
}
/* 容器自适应栅格：一行一个字段。
   - 抽屉/对话框宽度有限 + 字段类型多样（数字/下拉/附件/多行文本），label 长度参差，
     多列布局极易因 label 撑爆 label-width 导致 label 和 content 脱节、错位。
   - 单列布局保证 label 与控件严格上下对齐、附件等宽内容能完整展开。 */
.ep-form__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  row-gap: 18px;
}
.ep-form__item {
  margin-bottom: 0;
}

/* 带过期提醒的字段组：内容区三列紧凑布局 */
.ep-form__item--group {
  :deep(.el-form-item__content) {
    display: block;
  }
}

.ep-form__field-group {
  width: 100%;
}

.ep-form__sub-label {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-bottom: 4px;
  line-height: 1.4;
}

.ep-form__auto-tag {
  display: inline-block;
  margin-left: 4px;
  padding: 0 5px;
  font-size: 10px;
  line-height: 16px;
  border-radius: 3px;
  color: var(--el-color-success);
  background: var(--el-color-success-light-9);
  vertical-align: middle;
}

/* 全局宽度工具类：确保 date-picker 等撑满列宽 */
.w-full {
  width: 100%;
}

.ep-form__label {
  display: inline-flex;
  align-items: center;
  line-height: 1.4;
}
.ep-form__hint {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 15px;
  height: 15px;
  margin-left: 5px;
  border-radius: 50%;
  background: var(--el-color-primary-light-9, #eef2ff);
  color: var(--el-color-primary, #4f46e5);
  font-size: 11px;
  font-weight: 700;
  font-style: normal;
  line-height: 1;
  cursor: help;
  user-select: none;
  transition:
    transform 0.15s ease,
    background-color 0.15s ease,
    box-shadow 0.15s ease;
}

.ep-form__hint:hover,
.ep-form__hint:focus-visible {
  transform: scale(1.15);
  background: var(--el-color-primary-light-8, #e0e7ff);
  box-shadow: 0 2px 6px -2px var(--el-color-primary-light-5, #a5b4fc);
  outline: none;
}

/* 提示气泡：固定定位到 body，彻底脱离 el-form-item / el-card / el-drawer 的 overflow 裁剪链 */
.ep-form__bubble {
  position: fixed;
  z-index: 9999;
  min-width: 160px;
  max-width: 260px;
  padding: 8px 11px;
  border-radius: 8px;
  background: #1f2430;
  color: #fff;
  font-size: 12px;
  font-weight: 400;
  line-height: 1.55;
  text-align: left;
  white-space: normal;
  box-shadow: 0 10px 28px -12px rgba(31, 41, 55, 0.6);
  opacity: 0;
  visibility: hidden;
  transform: translateY(6px);
  pointer-events: none;
  transition:
    opacity 0.15s ease,
    transform 0.15s ease,
    visibility 0.15s;
}

.ep-form__bubble--visible {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}
</style>
