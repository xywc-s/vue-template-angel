<template>
  <el-container style="width: 100%; height: 100%; overflow-y: hidden">
    <el-aside width="340px" class="pr-10px" style="border-right: 1px solid var(--el-border-color)">
      <DepartmentList ref="$departmentRef" v-model="filters.departmentId"></DepartmentList>
    </el-aside>

    <el-main p="!y-0 !x-2">
      <div class="wrapper">
        <div class="flex-center-between">
          <div class="flex-center gap-2">
            <el-link
              type="danger"
              class="flex h-36px cursor-pointer"
              @click="handlePermissionExplain"
            >
              <i class="uno-ep-info-filled text-18px"></i>
              权限说明
            </el-link>
            <el-dropdown @command="handleBatchOperate">
              <el-button>
                批量操作
                <i class="uno-ep-arrow-down el-icon--right"></i>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="delete">删除</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <el-button type="primary" @click="() => handleForm('')">新增员工</el-button>
            <el-dropdown>
              <el-button type="primary">
                <i class="uno-ep-upload el-icon--left"></i>
                导入导出
                <i class="uno-ep-arrow-down el-icon--right"></i>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="handleImport">
                    <i class="uno-ep-upload el-icon--left"></i>
                    导入员工
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>

          <div class="flex-center gap-2">
            <el-input v-model.trim="filters.keyword" placeholder="员工编码/姓名/电话/邮箱" />
            <div class="flex-center">
              <el-button type="primary" @click="searchList">
                <i class="uno-ep-search el-icon--left"></i>
                搜索
              </el-button>
              <el-button @click="resetFilters">
                <i class="uno-ep-refresh-left el-icon--left"></i>
                重置
              </el-button>
            </div>
          </div>
        </div>

        <div class="mt-10px">
          <VxeGrid ref="$table" v-bind="tableOptions">
            <template #roleNames="{ row }">
              <div class="flex-center gap-1 flex-wrap">
                <el-tag
                  v-for="role in row.roles"
                  :key="role.id"
                  size="small"
                  class="!text-[var(--el-color-primary)] !text-12px !cursor-pointer"
                  @click.stop="handleViewRolePermission(role)"
                >
                  {{ role.name }}
                </el-tag>
              </div>
            </template>
            <template #operate="{ row }">
              <el-space>
                <el-button type="primary" size="small" @click="handleForm(row.code)">
                  编辑
                </el-button>
                <el-button type="danger" size="small" @click="handleDelete([row])">删除</el-button>
              </el-space>
            </template>
          </VxeGrid>
        </div>
      </div>
    </el-main>

    <UserModal
      v-model:visible="userVisible"
      :user-code="userCode"
      :department-id="filters.departmentId"
      @confirm="searchList"
    ></UserModal>

    <RolePermissionModal v-model="rolePermissionModalVisible" :role="currentRole" />
    <PermissionExplain v-model="permissionExplainVisible" />
  </el-container>
</template>

<script setup lang="ts">
import { useConfirm, useFilters, useNotify, useTable } from '@angelyeast/repository'
import { UserColumns } from '@@/user/constants'
import { saveUsers, deleteUsers, getUsers } from '@/api/departmentEmployee'
import { findPageByMap as findDepartmentList } from '@/api/department'
import { findPageByMap as findRoleList } from '@/api/role'
import { updateUserRole } from '@/api/user'
import RolePermissionModal from '@@/permission/components/RolePermissionModal.vue'
import PermissionExplain from '@@/permission/components/PermissionExplain.vue'
import DepartmentList from '@@/department/components/DepartmentList.vue'
import UserModal from '@@/user/components/UserModal.vue'
import type { Role } from '@/types/role'

definePage({
  name: 'department-list',
  meta: {
    title: '部门',
    order: 3
  }
})

const [filters, resetFilters] = useFilters({
  departmentId: '',
  keyword: ''
})

const $table = ref()
const { Table, tableOptions } = useTable()
Table.setColumns(UserColumns)
Table.setFilters(filters)
Table.setQuery(getUsers)
Table.resize($table)

/* 查询 */
const searchList = () => Table.fetchData({ page: 1 })

const userVisible = ref(false)
const userCode = ref<string>('')

/* 新增/编辑 */
const handleForm = (code = '') => {
  userVisible.value = true
  userCode.value = code
}

/* 导入员工 */
const handleImport = async () => {
  const cols = [
    // { field: 'departmentId', title: '部门ID' },
    { field: 'departmentFullName', title: '部门名称(全路径)' },
    // { field: 'departmentId', title: '部门ID' },
    { field: 'name', title: '姓名' },
    { field: 'code', title: '编码' },
    {
      field: 'type',
      title: '类型【领导或员工】',
      type: 'select',
      selectOptions: ['领导', '员工']
    },
    {
      field: 'roleCodes',
      title: '角色编码（逗号分隔）'
    }
  ]
  const fieldArr = cols.map((o) => o.field)
  useAsyncComponent((await import('@/components/ExcelImporter.vue')).default).show(
    { title: '导入人员数据', cols },
    async (data, instance) => {
      const $hotTable = instance.$refs.hotTable.hotInstance
      const { data: departmentList = [] } = await findDepartmentList({ page: 1, rows: 1000 })
      const { data: roleList = [] } = await findRoleList({
        category: 'employee',
        page: 1,
        rows: 1000
      })
      if (data.length === 0) {
        return false
      }
      const validDatas = $hotTable.getData().reduce((all, o, rowIndex) => {
        if (!$hotTable.isEmptyRow(rowIndex)) {
          const obj = o.reduce((allObj, val, i) => (allObj = { ...allObj, [fieldArr[i]]: val }), {})
          all.push({
            rowIndex,
            ...obj
          })
        }
        return all
      }, [])

      // 判断必填项：编码、价格和数量必填
      const validFields = ['departmentFullName', 'name', 'code', 'type', 'roleCodes']
      const errorFlag = validDatas.some((row) => {
        const errorFlag = validFields.some((key, colIndex) => {
          if (!row[key]) {
            $hotTable.getCell(row.rowIndex, colIndex).style.background = '#ffbeba'
            return !row[key]
          }
          // 校验部门全名是否正确
          if (key === 'departmentFullName') {
            const department = departmentList.find((o) => o.fullName === row[key])
            if (!department) {
              $hotTable.getCell(row.rowIndex, colIndex).style.background = '#ffbeba'
            }
            return !department
          }
          // 校验角色编码是否合规
          if (key === 'roleCodes') {
            // const roleCodes = row[key].split(',')
            // 兼容数据,区分 中英文逗号
            const roleCodes = row[key].split(/[，,]/g)
            const roleCompare = roleList.filter((o) => roleCodes.includes(o.code))
            // 必须要每个都验证成功, 如  222,111,333
            const roleFlag = roleCodes.every((code) => roleCompare.some((o) => o.code === code))
            if (!roleFlag) {
              $hotTable.getCell(row.rowIndex, colIndex).style.background = '#ffbeba'
            }
            return !roleFlag
          }
        })
        return errorFlag
      })

      if (errorFlag) {
        return false
      }

      const params = data.map((o) => {
        const roleCodes = o.roleCodes.split(',')
        return {
          departmentId: departmentList.find((child) => child.fullName === o.departmentFullName)?.id,
          userCode: o.code,
          type: o.type,
          roleIds: roleList
            .filter((child) => roleCodes.includes(child.code))
            .map((i) => i.id)
            .join(',')
        }
      })
      const { success } = await saveUsers(params)
      if (success) {
        const roleParams = data.map((o) => {
          const roleCodes = o.roleCodes.split(',')
          return {
            userCode: o.code,
            roleIds: roleList.filter((child) => roleCodes.includes(child.code)).map((i) => i.id)
          }
        })
        const roleRes = await updateUserRole(roleParams)
        if (roleRes.success) {
          useNotify('保存成功', 'success')
        }
        searchList()
      }

      instance.close()
    }
  )
}

/* 删除 */
const handleDelete = (rows) => {
  useConfirm(() => {}, {
    showClose: false,
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.cancelButtonLoading = true

        const params = rows.map((o) => ({
          departmentId: o.departmentId,
          employeeCode: o.code,
          type: o.type
        }))
        const { success } = await deleteUsers(params)
        if (success) {
          useNotify('删除成功', 'success')
          searchList()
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

const handleBatchOperate = (command: string | number | object) => {
  const selectRecords = $table.value?.getCheckboxRecords()
  if (!selectRecords.length) {
    useNotify('请选择要操作的数据', 'warning')
  } else {
    if (command === 'delete') {
      handleDelete(selectRecords)
    }
  }
}

/***************** 角色权限 ***************** */
const rolePermissionModalVisible = ref(false)
const currentRole = ref<Entity<Role>>()
const handleViewRolePermission = (role) => {
  rolePermissionModalVisible.value = true
  currentRole.value = role
}

/***************** 权限说明 ***************** */
const permissionExplainVisible = ref(false)
const handlePermissionExplain = () => {
  permissionExplainVisible.value = true
}

// 监听部门id变化，重新搜索
watch(
  () => filters.value.departmentId,
  (val) => {
    if (val) {
      searchList()
    }
  }
)
</script>

<style lang="scss" scoped>
.permission-explain {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 68vh;
  overflow-y: auto;

  &__section {
    width: 100%;
  }

  &__title {
    margin-bottom: 8px;
    color: var(--el-text-color-primary);
    font-size: 15px;
    font-weight: 600;
    line-height: 22px;
  }

  &__table {
    width: 100%;
  }
}
</style>
