<template>
  <div class="wrapper">
    <div class="mb-10px flex items-center gap-10px">
      <el-input
        v-model.trim="searchName"
        clearable
        placeholder="请输入姓名,按回车键搜索"
        @keyup.enter="handleSearch"
      />
      <el-button type="primary" @click="handleSearch">搜索</el-button>
    </div>
    <vxe-grid ref="tableRef" v-bind="tableOptions"></vxe-grid>
  </div>
</template>

<script setup lang="ts">
import { useTable } from '@angelyeast/repository'
import { debounce, throttle } from 'lodash-es'
import { onBeforeUnmount, ref, watch } from 'vue'
import { getUsers } from '@/api/departmentEmployee'

const props = defineProps<{
  roleId: string
}>()

const tableRef = ref()
const searchName = ref<string>('')

interface QuerySnapshot {
  roleId: string
  keyword: string
}

const lastQuerySnapshot = ref<QuerySnapshot | null>(null)

const { Table, tableOptions } = useTable({
  keepSource: true,
  showOverflow: false,
  height: '500px'
})

Table.setPager({
  enabled: true,
  pageSize: 20,
  pageSizes: [20, 50, 100],
  layouts: ['Sizes', 'PrevPage', 'Number', 'NextPage', 'FullJump', 'Total']
})

Table.setColumns([
  { field: 'name', title: '姓名' },
  { field: 'code', title: '编码' },
  { field: 'phone', title: '电话' },
  { field: 'email', title: '邮箱' },
  { field: 'departmentFullName', title: '部门' },
  { field: 'roleNames', title: '角色' }
])
Table.setQuery(getUsers, {
  onBefore: (params: any) => {
    const keyword: string = searchName.value.trim()
    params.roleId = props.roleId
    params.keyword = keyword
    return params
  }
})

/**
 * 创建快照
 */
const buildQuerySnapshot = (): QuerySnapshot => {
  return {
    roleId: props.roleId,
    keyword: searchName.value.trim()
  }
}

/**
 * 查询用户列表
 */
const triggerSearch = ({ force = false }: { force?: boolean } = {}) => {
  const snapshot: QuerySnapshot = buildQuerySnapshot()
  if (!snapshot.roleId) return

  const isDuplicateQuery =
    !force &&
    lastQuerySnapshot.value?.roleId === snapshot.roleId &&
    lastQuerySnapshot.value?.keyword === snapshot.keyword

  if (isDuplicateQuery) return

  lastQuerySnapshot.value = snapshot
  if (tableOptions.pagerConfig) {
    tableOptions.pagerConfig.currentPage = 1
  }
  Table.fetchData({ page: 1 })
}

const throttledSearch = throttle(
  () => {
    triggerSearch()
  },
  800,
  {
    leading: true,
    trailing: false
  }
)

const debouncedSearch = debounce(() => {
  throttledSearch()
}, 300)

/**
 * 手动防抖查询
 */
const handleSearch = () => {
  debouncedSearch()
}

watch(
  () => props.roleId,
  (newVal: string) => {
    if (newVal) {
      debouncedSearch.cancel()
      throttledSearch.cancel()
      lastQuerySnapshot.value = null
      triggerSearch({ force: true })
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  debouncedSearch.cancel()
  throttledSearch.cancel()
})
</script>

<style scoped></style>
