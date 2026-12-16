<template>
  <div v-loading="loading" class="w-full h-full">
    <div v-if="showSearchInput" class="flex gap-4">
      <div class="color-#606266 shrink-0">搜索：</div>
      <el-input
        key="filterText"
        v-model="filterText"
        class="!grow-0"
        w="!240px"
        placeholder="请输入关键字"
        clearable
      />
    </div>
    <div>
      <el-checkbox
        v-model="checkedAll"
        :disabled="Boolean(filterText.length) || isDisabled"
        label="全选"
        :indeterminate="isIndeterminate"
        @change="handleChangeAll"
      />
    </div>

    <el-tree
      ref="treeRef"
      :data="datas"
      show-checkbox
      default-expand-all
      node-key="code"
      highlight-current
      :expand-on-click-node="false"
      :check-on-click-node="true"
      :default-checked-keys="modelValue"
      :check-strictly="true"
      :props="{ ...defaultProps, disabled: () => isDisabled }"
      class="ml-15px pr-20px w-full h-full overflow-y-auto"
      v-bind="$attrs"
      :filter-node-method="filterNode"
      @check="handleCheck"
    >
      <template #default="{ data }">
        <span>{{ data.name }}</span>
      </template>
    </el-tree>
  </div>
</template>

<script setup lang="ts">
import { useFetch } from '@angelyeast/repository'
import { usePermission } from '@angelyeast/micro-frontend'
import { uniq } from 'lodash-es'
import { getCurrentPermissionList } from '@/api/permission'
import type { RoleCategory } from '@/types/role'
import type { Permission } from '@/types/permission'

defineOptions({
  inheritAttrs: false
})

type Props = {
  roleId?: string
  category?: RoleCategory
  showSearchInput?: boolean
}
const props = withDefaults(defineProps<Props>(), {
  category: 'employee',
  showSearchInput: true
})

const modelValue = defineModel<Array<string>>({ default: () => [] })

const defaultProps = {
  children: 'children',
  label: 'name'
}

const isDisabled = computed(() => {
  return !!useAttrs()?.disabled
})

const treeRef = useTemplateRef('treeRef')
const loading = ref<boolean>(false)
const datas = ref<any[]>([])
const { permissionList } = usePermission()

/* 全选所有 */
const checkedAll = ref<boolean>(false)
const isIndeterminate = ref(false)
const handleChangeAll = (value: string | number | boolean): void => {
  isIndeterminate.value = false
  permissionList.value.forEach((code) => {
    treeRef.value?.setChecked(code, Boolean(value), true)
  })
  modelValue.value = !value ? [] : [...permissionList.value]
}

const handleCheck = (checkedNode: Permission, checkedDatas) => {
  console.log('🚀 ~ handleCheck ~ checkedNodes:', checkedNode)
  console.log('🚀 ~ handleCheck ~ handleCheck:', checkedDatas)
  const codes =
    checkedNode.parentCode !== '0'
      ? uniq([checkedNode.parentCode, ...checkedDatas.checkedKeys])
      : checkedDatas.checkedKeys
  modelValue.value = uniq(codes)
}

const loadPermissionList = async () => {
  useFetch(() => getCurrentPermissionList(), {
    loading,
    onSuccess({ data }) {
      datas.value = arrayToTree(data)
    }
  })
}
watch(() => props.category, loadPermissionList, { immediate: true })

watch(modelValue, (newVal) => {
  console.log('🚀 ~ newVal:', newVal)
  checkedAll.value = newVal === permissionList.value
  console.log('🚀 ~ checkedAll.value = newVal:', checkedAll.value)
  isIndeterminate.value = newVal.length > 0 && newVal.length < permissionList.value.length
})

// 搜索
const filterText = ref('')
const showSearchInput = props.showSearchInput
watch(filterText, (val) => {
  treeRef.value!.filter(val)
})
const filterNode = (value: string, data) => {
  if (!value) return true
  return data.name.includes(value)
}
</script>

<style lang="scss" scoped>
:deep(.el-tree-node.is-expanded.customNodeClass) > .el-tree-node__children {
  display: flex;
  flex-wrap: wrap;
  flex-direction: row;
  > .el-tree-node {
    flex-basis: 33%;
    flex-shrink: 0;
  }
}
</style>
