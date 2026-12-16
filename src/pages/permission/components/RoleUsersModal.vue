<template>
  <el-dialog
    v-model="dialogVisible"
    title="权限人员查看"
    width="1000px"
    destroy-on-close
    @close="close"
  >
    <div class="role-list-wrap">
      <el-tabs v-model="activeTab" type="card">
        <el-tab-pane
          v-for="role in roleList"
          :key="role.roleId"
          :label="role.roleName"
          :name="role.roleId"
        >
          <UserTable :role-id="role.roleId" />
        </el-tab-pane>
      </el-tabs>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { useNotify } from '@angelyeast/repository'
import UserTable from './UserTable.vue'

const dialogVisible = ref<boolean>(false)
const permissionCode = ref<string>('')
const roleList = ref<any[]>([])

const activeTab = ref<string>('')

const open = (config: any) => {
  const { code, targetRole = [] } = config
  console.log(code, targetRole, 'config')
  if (!code || !targetRole.length) {
    useNotify('请选择权限和角色', 'error')
    return
  }
  dialogVisible.value = true
  roleList.value = targetRole
  if (roleList.value.length > 0) {
    activeTab.value = roleList.value[0].roleId
  }
  permissionCode.value = code
}

const close = () => {
  dialogVisible.value = false
  roleList.value = []
  permissionCode.value = ''
}

defineExpose({
  open
})
</script>

<style scoped></style>
