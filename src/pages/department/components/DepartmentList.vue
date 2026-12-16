<template>
  <div class="wrapper">
    <div class="flex justify-between mb-10px">
      <el-input
        v-model.trim="searchKey"
        clearable
        placeholder="搜索部门"
        @keyup.enter="handleSearch"
      >
        <template #suffix>
          <i class="uno-ep-search cursor-pointer" @click="handleSearch"></i>
        </template>
      </el-input>
      <el-dropdown
        v-if="!dataSource.length"
        class="flex-none pl-15px"
        @command="handleCommand('top')"
      >
        <el-link><i class="uno-mingcute:more-2-line"></i></el-link>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="top">新增顶级部门</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>

    <div v-loading="treeLoading" element-loading-text="排序保存中...">
      <el-scrollbar class="table-wrap">
        <el-tree
          ref="treeRef"
          :data="dataSource"
          :draggable="!treeLoading"
          :allow-drop="allowDrop"
          node-key="id"
          :highlight-current="false"
          :filter-node-method="filterNode"
          :expand-on-click-node="false"
          :props="{
            class: (data: any) => highlightNodeClass(data),
            children: 'children',
            label: 'name'
          }"
          @node-drag-start="nodeDragStart"
          @node-drag-end="nodeDragEnd"
        >
          <template #default="{ node, data }">
            <div class="w-full flex items-center justify-between overflow-hidden">
              <el-text
                class="flex-grow-1 box-border py-6px"
                size="small"
                truncated
                @click.stop="handleNodeClick(data)"
              >
                {{ node.label }}
              </el-text>

              <el-dropdown
                class="pl-5px flex-shrink-0"
                @command="
                  (command) => {
                    handleCommand(command, data)
                  }
                "
              >
                <el-link><i class="uno-mingcute:more-2-line"></i></el-link>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="add">新增下级部门</el-dropdown-item>
                    <el-dropdown-item command="edit">编辑部门</el-dropdown-item>
                    <el-dropdown-item command="del">删除</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </template>
        </el-tree>
      </el-scrollbar>
    </div>

    <DepartmentModal
      :id="dialog.id"
      v-model="dialog.visible"
      :parent-code="dialog.parentCode"
      @refresh="onSearch"
    ></DepartmentModal>
  </div>
</template>

<script lang="ts" setup>
import { useConfirm, useNotify } from '@angelyeast/repository'
import { cloneDeep, debounce } from 'lodash-es'
import { deleteEntity, getDepartmentTree, setDepartmentPriority } from '@/api/department'
import DepartmentModal from '@@/department/components/DepartmentModal.vue'

interface DepartmentTreeData {
  id: string
  code: string
  name: string
  parentCode: string
  children?: DepartmentTreeData[]
  [key: string]: any
}

interface DepartmentTreeNode {
  data: DepartmentTreeData
  parent?: {
    childNodes: DepartmentTreeNode[]
  } | null
}

interface DepartmentSortItem {
  code: string
  priority: number
}

type NodeDropType = 'before' | 'after' | 'inner' | 'none'

const modelValue = defineModel<string>({ default: '' })
const searchKey = ref('')

const treeRef = ref()
const dataSource = ref<DepartmentTreeData[]>([])
const treeLoading = ref(false)
const dragSnapshot = ref<DepartmentTreeData[] | null>(null)
const expandedNodeKeys = ref<string[]>([])

const filterNode = (value: string, data: any) => {
  if (!value) return true
  return data.name?.includes(value) || false
}

const currentNodeKey = ref('')
const handleNodeClick = debounce((data: any) => {
  modelValue.value = data.id
  currentNodeKey.value = data.id
}, 100)
const highlightNodeClass = ({ id }: DepartmentTreeData) => {
  return id === currentNodeKey.value ? 'highlight' : ''
}

const handleSearch = () => {
  treeRef.value!.filter(searchKey.value)
}

const collectExpandedKeys = (list: DepartmentTreeData[] = []) => {
  return list.reduce<string[]>((keys, item) => {
    const node = treeRef.value?.getNode?.(item.id)
    if (node?.expanded) {
      keys.push(item.id)
    }

    if (item.children?.length) {
      keys.push(...collectExpandedKeys(item.children))
    }

    return keys
  }, [])
}

const restoreExpandedNodes = () => {
  expandedNodeKeys.value.forEach((key) => {
    const node = treeRef.value?.getNode?.(key)
    if (node) {
      node.expanded = true
    }
  })
}

const syncTreeState = async () => {
  await nextTick()

  const firstNode = dataSource.value[0]
  if (!firstNode) return

  restoreExpandedNodes()

  const shouldSelectFirst = !modelValue.value && !currentNodeKey.value
  const targetKey = modelValue.value || currentNodeKey.value || firstNode.id
  if (shouldSelectFirst) {
    currentNodeKey.value = firstNode.id
    modelValue.value = firstNode.id
  } else {
    currentNodeKey.value = targetKey
  }

  const activeNode = treeRef.value?.getNode?.(targetKey) || treeRef.value?.getNode?.(firstNode.id)
  if (activeNode) {
    activeNode.expanded = true
  }
}

const dialog = reactive({
  visible: false,
  id: '',
  parentCode: ''
})

const handleCommand = async (command: string, row?: any) => {
  if (command === 'top') {
    dialog.id = ''
    dialog.parentCode = '0'
    dialog.visible = true
  } else if (['add', 'edit'].includes(command)) {
    dialog.id = command === 'add' ? '' : row.id
    dialog.parentCode = command === 'add' ? (!row ? '' : row.code) : row.parentCode
    dialog.visible = true
  } else if (command === 'del') {
    useConfirm(() => {}, {
      showClose: false,
      beforeClose: async (action, instance, done) => {
        if (action === 'confirm') {
          instance.confirmButtonLoading = true
          instance.cancelButtonLoading = true

          const { success } = await deleteEntity({
            id: row.id
          })
          if (success) {
            useNotify('删除成功', 'success')
            modelValue.value = ''
            onSearch()
          }

          done()
          instance.confirmButtonLoading = false
          instance.cancelButtonLoading = false
        } else {
          done()
        }
      }
    })
  }
}

const onSearch = async () => {
  expandedNodeKeys.value = collectExpandedKeys(dataSource.value)

  const { success, data } = await getDepartmentTree({ page: 1, rows: 9999 })
  if (success) {
    dataSource.value = data
    await syncTreeState()
  }
}

/** 节点是否可以成为目标位置 */
const allowDrop = (dragNode: DepartmentTreeNode, dropNode: DepartmentTreeNode, type: string) => {
  if (type === 'inner') return false

  const { data: dragData } = dragNode
  const { data: dropData } = dropNode

  // 只能同级前后挪动
  return dragData.parentCode === dropData.parentCode
}

const nodeDragStart = () => {
  if (treeLoading.value) return

  expandedNodeKeys.value = collectExpandedKeys(dataSource.value)
  dragSnapshot.value = cloneDeep(dataSource.value)
}

/** 拖拽结束后 后端更新 */
const nodeDragEnd = async (
  dragNode: DepartmentTreeNode,
  dropNode: DepartmentTreeNode | null,
  type: NodeDropType
) => {
  if (treeLoading.value || !dropNode || type === 'none') {
    dragSnapshot.value = null
    return
  }

  const siblingNodes = dropNode.parent?.childNodes ?? []
  const sort = siblingNodes
    .map((node, index) => {
      const { code } = node.data || {}
      if (!code) return null

      return {
        code,
        priority: index + 1
      }
    })
    .filter((item): item is DepartmentSortItem => item !== null)

  if (!sort.length) {
    dragSnapshot.value = null
    return
  }

  const payload = {
    parentCode: dragNode.data.parentCode || '0',
    sort
  }

  treeLoading.value = true
  try {
    const { success } = await setDepartmentPriority(payload)
    if (!success) {
      throw new Error('setDepartmentPriority failed')
    }

    useNotify('排序成功', 'success')
    await onSearch()
  } catch {
    if (dragSnapshot.value) {
      dataSource.value = cloneDeep(dragSnapshot.value)
      await syncTreeState()
    }
    useNotify('排序失败，已恢复原排序', 'error')
  } finally {
    treeLoading.value = false
    dragSnapshot.value = null
  }
}

onMounted(() => {
  if (!dataSource.value.length) {
    onSearch()
  }
})
</script>

<style lang="scss">
.highlight > .el-tree-node__content {
  background-color: #f5f7fa;
}
</style>
