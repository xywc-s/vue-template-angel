<template>
  <div class="wrapper">
    <el-form ref="ruleFormRef" :model="ruleForm">
      <el-form-item label="" prop="manager">
        <UserInput v-model="ruleForm.manager" class="!w-200px"></UserInput>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="loadData">
          <i class="uno-ep-search el-icon--left"></i>
          搜索
        </el-button>
        <el-button @click="resetForm">
          <i class="uno-ep-refresh-left el-icon--left"></i>
          重置
        </el-button>
      </el-form-item>
    </el-form>

    <vxe-toolbar ref="$toolbar" custom>
      <template #buttons>
        <el-space wrap>
          <el-button type="primary" @click="handleOperate('add')">
            <i class="uno-ep-plus el-icon--left"></i>
            新增
          </el-button>
        </el-space>
      </template>
      <template #tools></template>
    </vxe-toolbar>

    <div class="table-wrap">
      <vxe-table
        ref="tableRef"
        :loading="loading"
        border
        auto-resize
        size="mini"
        :height="'100%'"
        :data="tableDatas"
      >
        <vxe-column type="seq" title="序号" width="50"></vxe-column>
        <vxe-column field="name" title="授权人" width="130">
          <template #default="{ row }">
            <UserInfo :value="row.code">
              <el-link type="primary" :underline="false">{{ row.name }}</el-link>
            </UserInfo>
          </template>
        </vxe-column>
        <vxe-column field="users" title="可查看人员">
          <template #default="{ row }">
            <el-space wrap>
              <span v-for="item in visibleUsers(row)" :key="item.code">
                {{ item.name }}
              </span>
              <el-link
                v-if="row.users && row.users.length > maxVisibleUsers"
                type="primary"
                :underline="false"
                class="expand-link"
                @click="toggleExpand(row)"
              >
                {{ isRowExpanded(row) ? '收起' : `更多(${row.users.length - maxVisibleUsers})` }}
              </el-link>
            </el-space>
          </template>
        </vxe-column>
        <vxe-column field="operate" title="操作" width="130">
          <template #default="{ row }">
            <el-space>
              <el-button type="primary" size="small" @click="handleOperate('edit', row)">
                编辑
              </el-button>
              <el-button type="danger" size="small" @click="handleOperate('del', row)">
                删除
              </el-button>
            </el-space>
          </template>
        </vxe-column>
      </vxe-table>
    </div>

    <SettingSuperiorSubordinateModal
      v-model:visible="visible"
      :datas="datas"
      @confirm="loadData"
    ></SettingSuperiorSubordinateModal>
  </div>
</template>

<script setup lang="ts">
import { useConfirm, useFilters, useNotify } from '@angelyeast/repository'
import { findAllManagerUser, saveManagerUser } from '@/api/departmentEmployee'
import SettingSuperiorSubordinateModal from '@@/department/components/SettingSuperiorSubordinateModal.vue'
definePage({
  name: 'department-superior-subordinate',
  meta: {
    title: '人员配置设置',
    hidden: true
  }
})

type Form = {
  manager?: { code: string; name: string }
}
const [ruleForm, resetForm] = useFilters<Form>({
  manager: undefined
})

const $toolbar = ref()
const $table = ref()

const loading = ref(false)
const tableDatas = ref([])
// 每行最多显示的用户数量（常量，不需要响应式）
const maxVisibleUsers = 15
// 展开状态映射
const expandedRows = ref<Set<string>>(new Set())

const loadData = async () => {
  loading.value = true
  const params = {
    managerCodes: !ruleForm.value.manager ? [] : [ruleForm.value.manager.code]
  }
  const { success, data } = await findAllManagerUser(params)
  loading.value = false
  if (success) {
    // 使用markRaw标记数据为非响应式，减少响应式追踪开销
    tableDatas.value = data.map((item: any) => {
      // 标记users数组中的每个用户对象为非响应式
      if (item.users && Array.isArray(item.users)) {
        item.users = item.users.map((user: any) => markRaw(user))
      }
      return item
    })
    // 重置展开状态
    expandedRows.value.clear()
  }
}

// 获取可见的用户列表
const visibleUsers = (row: any) => {
  if (!row.users || !Array.isArray(row.users)) return []
  const rowKey = row.code || row.id
  const isExpanded = expandedRows.value.has(rowKey)

  if (isExpanded || row.users.length <= maxVisibleUsers) {
    return row.users
  }
  return row.users.slice(0, maxVisibleUsers)
}

// 检查行是否展开
const isRowExpanded = (row: any) => {
  const rowKey = row.code || row.id
  return expandedRows.value.has(rowKey)
}

// 切换展开/收起
const toggleExpand = (row: any) => {
  const rowKey = row.code || row.id
  if (expandedRows.value.has(rowKey)) {
    expandedRows.value.delete(rowKey)
  } else {
    expandedRows.value.add(rowKey)
  }
}

const visible = ref(false)
const datas = ref<any>(null)
const handleOperate = (command: string, row?: any) => {
  console.log(row)
  if (command === 'add') {
    visible.value = true
    datas.value = null
  } else if (command === 'edit') {
    visible.value = true
    datas.value = row
  } else if (command === 'del') {
    useConfirm(() => {}, {
      showClose: false,
      beforeClose: async (action, instance, done) => {
        if (action === 'confirm') {
          instance.confirmButtonLoading = true
          instance.cancelButtonLoading = true

          const { success } = await saveManagerUser({
            managerCode: row.code,
            userCodes: []
          })
          if (success) {
            useNotify('删除成功', 'success')
            loadData()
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

onMounted(() => {
  nextTick(() => {
    if ($toolbar.value) $table.value?.connect($toolbar.value)
  })
  loadData()
})
</script>

<style lang="scss" scoped></style>
