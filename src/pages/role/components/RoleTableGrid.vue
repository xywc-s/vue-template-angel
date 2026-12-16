<template>
  <div class="flex-center-between mb-12px">
    <Btn
      preset="add"
      @click="() => toRoleCreate({ type: roleType, category: filters.category })"
    ></Btn>
    <ElRadioGroup v-model="filters.category" mr="20px" @change="searchList">
      <ElRadio v-for="(label, key) in roleCategoryMap" :key="key" :value="key">
        {{ label }}
      </ElRadio>
    </ElRadioGroup>
  </div>

  <VxeGrid ref="tableRef" v-bind="tableOptions">
    <template #status="{ row }">
      <StatusTag :status="row.status"></StatusTag>
    </template>
    <template #operate="{ row }">
      <el-dropdown trigger="click" @command="(command: string) => handleCommand(command, row)">
        <el-button size="small">
          <i class="uno-ep-setting"></i>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="view">
              <i class="uno-ep-view ep-icon--left"></i>
              查看权限
            </el-dropdown-item>
            <el-dropdown-item command="viewMember">
              <i class="uno-ep-view ep-icon--left"></i>
              查看人员
            </el-dropdown-item>
            <el-dropdown-item v-if="roleType === row.type" command="edit">
              <el-text type="primary">
                <i class="uno-ep-edit ep-icon--left"></i>
                编辑
              </el-text>
            </el-dropdown-item>
            <el-dropdown-item v-if="roleType === row.type" command="delete">
              <el-text type="danger">
                <i class="uno-ep-delete ep-icon--left"></i>
                删除
              </el-text>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </template>
  </VxeGrid>

  <RoleMemberModal v-model="memberModalVisible" :role-id="selectedRoleId"></RoleMemberModal>
</template>

<script setup lang="ts">
import { useTable, useFilters } from '@angelyeast/repository'
import { Role, RoleType, type RoleCategory } from '@/types/role'
import { fields, roleCategoryMap } from '@@/role/constants.js'
import { findPageByMap, getDefaultRoles } from '@/api/role.js'
import { useRole } from '@@/role/index.js'
import RoleMemberModal from './RoleMemberModal.vue'
import type { VxeTableInstance } from 'vxe-table'

type Props = {
  /** 角色类型 */
  roleType?: RoleType
}
const props = withDefaults(defineProps<Props>(), {
  roleType: '一般角色'
})

const tableRef = ref<VxeTableInstance<Role>>()

const memberModalVisible = ref(false)
const selectedRoleId = ref<string>('')

const [filters] = useFilters({
  category: 'employee' as RoleCategory
})
const { Table, tableOptions } = useTable<Role>()
Table.setColumns(fields).setFilters(filters)
Table.setQuery(props.roleType === '一般角色' ? findPageByMap : getDefaultRoles)
Table.resize(tableRef)

/* 查询 */
const searchList = () => Table.fetchData({ page: 1 })
const { handleRemove, toRoleEdit, toRoleCreate, toRoleDetails } = useRole()

const handleCommand = (command: string, row: Entity<Role>) => {
  switch (command) {
    case 'edit':
      toRoleEdit(row)
      break
    case 'view':
      toRoleDetails(row.id)
      break
    case 'delete':
      handleRemove(row.id, searchList)
      break
    case 'viewMember':
      selectedRoleId.value = row.id
      memberModalVisible.value = true
      break
    default:
      break
  }
}

searchList()
</script>
