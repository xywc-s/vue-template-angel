<template>
  <vxe-modal
    v-model="dialogVisible"
    :title="title || '权限查看'"
    width="900px"
    top="5vh"
    @show="onShow"
  >
    <div class="mb-10px flex items-center gap-12px">
      <el-input
        v-model.trim="searchKeyword"
        clearable
        placeholder="本地检索权限名称"
        class="flex-grow-1"
      />
      <el-switch
        v-model="showOwnedOnly"
        active-text="仅显示拥有权限"
        inactive-text="显示全部权限"
        class="flex-none"
      />
    </div>
    <div v-loading="dialogLoading" class="h-[60vh] overflow-y-auto">
      <el-tree
        :data="filteredPermissionTree"
        :props="{ label: 'name', children: 'children', class: getNodeClass }"
        node-key="code"
        default-expand-all
        class="permission-tree"
      ></el-tree>
    </div>
  </vxe-modal>
</template>

<script setup lang="ts">
import { isEmpty } from 'lodash-es'
import { findPermissions } from '@/api/permission'
import { findRolePermissionEntity } from '@/api/role'
import type { Role } from '@/types/role'

defineOptions({ name: 'RolePermissionModal' })
type Props = {
  /** 角色 */
  role?: Entity<Role>
  /** 标题 */
  title?: string
  /** 是否仅显示全部权限 */
  showAll?: boolean
}
const props = defineProps<Props>()
const dialogVisible = defineModel<boolean>({ required: true, default: false })
const dialogLoading = ref<boolean>(false)
const permissionList = ref<any[]>([])
const allPermissionList = ref<any[]>([])
const searchKeyword = ref<string>('')
const showOwnedOnly = ref<boolean>(true)

const permissionSet = computed<Set<string>>(() => {
  const ids: string[] = permissionList.value.map((item) => item.permissionId).filter(Boolean)
  return new Set(ids)
})

const permissionTree = computed<any[]>(() => arrayToTree(allPermissionList.value))
const filteredPermissionTree = computed<any[]>(() => {
  const keyword: string = searchKeyword.value.toLowerCase()
  return filterTree(permissionTree.value, keyword)
})

const getNodeClass = (data: any): string => {
  return permissionSet.value.has(data.id) ? 'owned-permission-node' : ''
}

const filterTree = (tree: any[], keyword: string): any[] => {
  const result: any[] = []

  for (const node of tree) {
    const children: any[] = filterTree(node.children || [], keyword)
    const isOwned: boolean = permissionSet.value.has(node.id)
    const matchOwned: boolean = !showOwnedOnly.value || isOwned
    const matchName: boolean =
      !keyword ||
      String(node.name || '')
        .toLowerCase()
        .includes(keyword)
    const keepNode: boolean = (matchOwned && matchName) || children.length > 0

    if (keepNode) {
      result.push({
        ...node,
        children
      })
    }
  }

  return result
}

const onShow = async () => {
  searchKeyword.value = ''
  if (!isEmpty(props.showAll)) showOwnedOnly.value = props.showAll
  if (!props.role) return
  dialogLoading.value = true
  const { success, data } = await findRolePermissionEntity(props.role.id)
  const { success: allSuccess, data: allData } = await findPermissions({
    page: 1,
    rows: 999,
    category: props.role.category
  })
  dialogLoading.value = false
  if (success) {
    permissionList.value = data
  }
  if (allSuccess) {
    allPermissionList.value = allData
  }
}
</script>

<style scoped lang="scss">
:deep(.permission-tree .el-tree-node__content) {
  min-height: 24px;
  padding: 0 6px;
}

:deep(.permission-tree .el-tree-node__label) {
  font-size: 13px;
  line-height: 1.2;
}

:deep(.permission-tree .el-tree-node) {
  margin: 1px 0;
}

:deep(.permission-tree .el-tree-node.is-expanded > .el-tree-node__children) {
  display: flex;
  flex-wrap: wrap;
  flex-direction: row;
}

:deep(.permission-tree .el-tree-node.is-expanded > .el-tree-node__children > .el-tree-node) {
  flex: 0 0 25%;
  max-width: 25%;
  min-width: 0;
}

:deep(.owned-permission-node > .el-tree-node__content) {
  color: var(--el-color-primary);
  font-weight: 600;
}
</style>
