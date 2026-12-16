<template>
  <vxe-modal v-model="dialogVisible" title="人员选择" width="90%" height="90vh" show-footer>
    <template #default>
      <el-container style="width: 100%; height: 100%; overflow-y: hidden">
        <el-aside width="240px">
          <div class="wrapper box-wrapper">
            <div class="col-title">
              <el-text tag="b">部门列表</el-text>
            </div>

            <el-input
              v-model.trim="searchDepartmentKey"
              clearable
              placeholder="搜索部门"
              class="flex-none mb-10px"
            >
              <template #suffix>
                <i class="uno-ep-search"></i>
              </template>
            </el-input>

            <el-scrollbar ref="scrollTreeRef" class="table-wrap">
              <el-tree
                ref="treeRef"
                :data="treeData"
                :props="defaultProps"
                node-key="code"
                :filter-node-method="filterNode"
                lazy
                :expand-on-click-node="false"
                :load="loadNode"
                class="h-500px my-4px"
                @node-click="handleNodeClick"
              />
            </el-scrollbar>
          </div>
        </el-aside>

        <el-main w="!1/2" p="!0" mx="8px" overflow="!hidden">
          <div class="box-wrapper h-full flex flex-col">
            <div class="col-title">
              <el-text tag="b">部门人员</el-text>
            </div>

            <el-input
              v-model.trim="querys.queryString"
              clearable
              placeholder="搜索人员"
              class="flex-none mb-10px"
              @keyup.enter="handleSearchMiddleTable"
              @clear="handleSearchMiddleTable"
            >
              <template #suffix>
                <i class="uno-ep-search" @click="handleSearchMiddleTable"></i>
              </template>
            </el-input>

            <div flex="grow-1">
              <VxeGrid
                ref="$middleTable"
                v-bind="tableOptions"
                height="100%"
                :checkbox-config="{ checkField: 'checked', trigger: 'row' }"
                :row-config="{ keyField: 'code' }"
                @checkbox-change="handleMiddleTableCheckboxChange"
                @checkbox-all="handleMiddleTableCheckboxAll"
              >
                <template #department="{ row }">
                  <el-text truncated type="info" size="small">
                    {{ getDepartmentText(row) }}
                  </el-text>
                </template>
              </VxeGrid>
            </div>
          </div>
        </el-main>

        <el-main w="!1/2" p="!0" overflow="!hidden">
          <div class="wrapper box-wrapper">
            <div class="flex-none flex items-center justify-between py-6px">
              <el-text tag="b" type="info">
                已选
                <el-text type="danger">{{ selectedUsers.length }}</el-text>
                人
              </el-text>
              <el-button
                v-if="selectedUsers.length > 0"
                type="danger"
                size="small"
                @click="clearSelectedUsers"
              >
                清空
              </el-button>
            </div>

            <el-input
              v-model.trim="selectedUserSearchKey"
              clearable
              placeholder="员工编码/姓名/电话/邮箱"
              class="flex-none mb-10px"
            >
              <template #suffix>
                <i class="uno-ep-search"></i>
              </template>
            </el-input>

            <div class="table-wrap">
              <VxeTable
                v-if="filteredSelectedUsers.length > 0"
                round
                height="100%"
                size="mini"
                show-overflow
                :scroll-y="{ enabled: true, gt: 0 }"
                :data="filteredSelectedUsers"
              >
                <vxe-column type="seq" width="50"></vxe-column>
                <vxe-column field="name" title="姓名" width="80"></vxe-column>
                <vxe-column field="code" title="编码" width="80"></vxe-column>
                <vxe-column field="departmentFullName" title="部门">
                  <template #default="{ row }">
                    {{ getDepartmentText(row) }}
                  </template>
                </vxe-column>
                <vxe-column field="operate" width="50">
                  <template #default="{ row }">
                    <el-button type="danger" size="small" circle text @click="removeUser(row)">
                      <i class="uno-ep-close"></i>
                    </el-button>
                  </template>
                </vxe-column>
              </VxeTable>
              <el-empty
                v-else
                :description="selectedUsers.length === 0 ? '暂无选择人员' : '无匹配人员'"
                class="flex-1"
              />
            </div>
          </div>
        </el-main>
      </el-container>
    </template>

    <template #footer>
      <el-space>
        <el-button type="primary" @click="handleConfirm">确定</el-button>
      </el-space>
    </template>
  </vxe-modal>
</template>

<script setup lang="ts">
import { useFilters, useTable } from '@angelyeast/repository'
import { findIndex } from 'lodash-es'
import { Auth, withJson } from '@angelyeast/service'
import type { ScrollbarInstance, TreeInstance } from 'element-plus'
import type Node from 'element-plus/es/components/tree/src/model/node'
import type { UserInfo } from '@angelyeast/model'

defineOptions({
  name: 'SecurityUserPicker'
})

const props = defineProps({
  initValue: {
    type: Array as PropType<UserInfo[]>,
    default: () => []
  }
})
const emits = defineEmits<{
  confirm: [params: UserInfo[]]
}>()

const dialogVisible = defineModel<boolean>('visible', { default: false })
watch(
  () => dialogVisible.value,
  (val) => {
    if (val) {
      resetData()
    }
  }
)

interface TreeNodeType {
  id: string
  name: string
  code: string
  fullName: string
  parentCode: string
  type: 'department' | 'user'
  userData?: UserInfo
  label?: string
  children?: TreeNodeType[]
  isLeaf?: boolean
}

/* ------部门列表------ */
const scrollTreeRef = ref<ScrollbarInstance>()
const treeRef = ref<TreeInstance>()
const treeData = ref<TreeNodeType[]>([])
const defaultProps = {
  children: 'children',
  label: 'name',
  isLeaf: 'isLeaf'
}
const searchDepartmentKey = ref('')
const loadNode = async (
  node: Node,
  resolve: (data: TreeNodeType[]) => void,
  reject: () => void
) => {
  const data: TreeNodeType[] = []

  const parentCode = node.level === 0 ? '691' : node.data.code
  const params = {
    page: 1,
    rows: 10000,
    status: '正常',
    parentCode
  }

  const { success, rows } = await Auth.Department.findList(params)
  if (success) {
    if (rows.length)
      data.push(
        ...rows.map((item: any) => ({
          ...item,
          type: 'department'
        }))
      )
    resolve(data)
  } else {
    reject()
  }
}
const filterNode = (value: string, data: any) => {
  if (!value) return true
  return data.name?.includes(value) || false
}
watch(searchDepartmentKey, (val) => {
  treeRef.value!.filter(val)
})
const handleNodeClick = async (node: TreeNodeType) => {
  // 查询该部门下的人员
  queryString.value = ''
  querys.value.deptartmentFullName = node.fullName
  search()
}

/* -----部门人员----- */
const $middleTable = ref()
const queryString = ref('')
const middleCurrentPageData = ref<UserInfo[]>([])
const [querys] = useFilters({
  dataKey: 'rows',
  deptartmentFullName: '',
  queryString: ''
})
const queryUser = (params) =>
  queryString.value
    ? Auth.User.findUserList(params)
    : Auth.post('/user/findPageListByMap', params, withJson())

const { Table, tableOptions } = useTable<UserInfo>()
Table.setColumns([
  { type: 'checkbox', width: 45 },
  { field: 'name', title: '姓名', width: 80 },
  { field: 'code', title: '编码', width: 80 },
  { field: 'department', title: '部门', slots: { default: 'department' } }
])
Table.setFilters(querys)
  .setQuery(queryUser)
  .setPager({
    layouts: ['Sizes', 'PrevPage', 'Number', 'NextPage', 'FullJump', 'Total'],
    pagerCount: 1
  })
  .resize($middleTable, {
    offset: 0,
    pagerLayout: false
  })

function search() {
  Table.fetchData({ page: 1 })
}

const handleMiddleTableCheckboxChange = ({ row, checked }: { row: UserInfo; checked: boolean }) => {
  if (checked) {
    // 检查是否已存在，避免重复添加
    if (!selectedUsers.value.some((user) => user.code === row.code)) {
      selectedUsers.value = [...selectedUsers.value, row]
    }
  } else {
    selectedUsers.value = selectedUsers.value.filter((user) => user.code !== row.code)
  }
}
const handleMiddleTableCheckboxAll = async ({
  records,
  checked
}: {
  records: UserInfo[]
  checked: boolean
}) => {
  if (checked) {
    // 全选时，先过滤掉已存在的记录，再分批处理
    const newRecords = records.filter(
      (record) =>
        findIndex(selectedUsers.value, function (user) {
          return user.code === record.code
        }) < 0
    )
    if (newRecords.length > 0) {
      selectedUsers.value = [...selectedUsers.value, ...newRecords]
    }
  } else {
    // 取消全选时，直接过滤当前页数据
    const currentPageDataIds = tableOptions.data!.map((user: any) => user.code)
    selectedUsers.value = selectedUsers.value.filter(
      (user) => !currentPageDataIds.includes(user.code)
    )
  }
}
// 人员搜索：有关键字时走 findDepartmentUser 服务端搜索，清空后回到当前部门人员
const handleSearchMiddleTable = () => {
  search()
}

/* ------已选人员------ */
const selectedUserSearchKey = ref('')
const selectedUsers = ref<UserInfo[]>([])
// 过滤后的已选人员列表
const filteredSelectedUsers = computed(() => {
  const searchKey = selectedUserSearchKey.value.toLowerCase().trim()
  if (!searchKey) return selectedUsers.value
  if (selectedUsers.value.length === 0) return []
  const userKeys = Object.keys(selectedUsers.value[0])

  return selectedUsers.value.filter((user) => {
    return userKeys.some((key) => {
      if (typeof user[key] === 'string') {
        return user[key].toLowerCase().includes(searchKey)
      }
      return false
    })
  })
})
// 清空已选人员
const clearSelectedUsers = () => {
  selectedUsers.value = []
  if (tableOptions.data?.length) {
    $middleTable.value.setCheckboxRow(tableOptions.data, false)
  }
}
// 删除已选用户
const removeUser = (row: UserInfo) => {
  selectedUsers.value = selectedUsers.value.filter((user) => user.code !== row.code)
  if (tableOptions.data?.length) {
    $middleTable.value.setCheckboxRow([row], false)
  }
}

watch(
  () => props.initValue,
  (val) => {
    selectedUsers.value = val || []
  },
  { deep: true }
)

/* 确定 */
const handleConfirm = async () => {
  emits('confirm', selectedUsers.value)
  dialogVisible.value = false
}

const resetData = () => {
  searchDepartmentKey.value = ''
  scrollTreeRef.value?.setScrollTop(0)
  if (treeRef.value) {
    for (let i = 0; i < treeRef.value.store._getAllNodes().length; i++) {
      treeRef.value.store._getAllNodes()[i].expanded = false
    }
  }

  querys.value.queryString = ''
  middleCurrentPageData.value = []
  Table.setData([])
  Table.setPage(1)

  selectedUserSearchKey.value = ''
  clearSelectedUsers()

  querys.value.deptartmentFullName = ''
  // 清空中间表格的选择状态
  if (tableOptions.data?.length) {
    $middleTable.value.setCheckboxRow(tableOptions.data, false)
  }
}

/**
 * 获取部门名称
 */
const getShowDepartment = (departmentFullName: string) => {
  if (!departmentFullName) return ''
  // 使用 split('-')分隔,将第一个以外的重新用-连接
  const departmentArr = departmentFullName.split('-')
  return departmentArr.slice(1).join('-')
}

/**
 * 表格中部门展示：优先使用完整部门路径，findDepartmentUser 搜索结果仅有 departmentName
 */
const getDepartmentText = (row: any) =>
  row.departmentFullName ? getShowDepartment(row.departmentFullName) : row.departmentName || ''
</script>

<style scoped lang="scss">
.box-wrapper {
  padding: 0 8px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;

  .col-title {
    flex: none;
    text-align: center;
    padding: 8px 0;
  }
}

.already-selected {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  height: 100%;
  padding: 0 8px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  background-color: #fff;
  overflow: hidden;

  .selected-item {
    border-bottom: 1px solid #e4e7ed;
  }
}
</style>
