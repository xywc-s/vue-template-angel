<template>
  <el-tree-select
    v-model="modelValue"
    placeholder="请选择部门"
    :data="options"
    node-key="id"
    :render-after-expand="false"
    show-checkbox
    filterable
    :check-strictly="true"
    :props="{
      children: 'children',
      label: 'name'
    }"
    v-bind="$attrs"
    @check="handleCheck"
  />
</template>

<script setup lang="ts">
import { has } from 'lodash-es'
import { getDepartmentTree } from '@/api/department'
defineOptions({ name: 'DepartmentSelect' })

const attrs = useAttrs()
const modelValue = defineModel<string | string[]>({ default: '' })

const options = ref<any[]>([])
const loadData = async () => {
  const { success, data } = await getDepartmentTree()
  if (success) {
    options.value = data
  }
}
loadData()
defineExpose({
  loadData
})

const handleCheck = (node: any, datas: any) => {
  if (has(attrs, 'multiple') && (attrs.multiple || attrs.multiple === '')) {
    modelValue.value = datas.checkedKeys
  } else {
    modelValue.value = datas.checkedKeys?.length ? datas.checkedKeys[0] : ''
  }
}
</script>
