<template>
  <div>
    <div class="flex-center-between">
      <TitleBar title="角色详情"></TitleBar>
      <div flex="~ center">
        <ElRadioGroup v-model="showOnlyChecked" mr="12px">
          <ElRadio :value="true">显示已有权限</ElRadio>
          <ElRadio :value="false">显示全部权限</ElRadio>
        </ElRadioGroup>
        <Btn preset="edit" mode="button" size="mini" @click="() => toRoleEdit(role!)">编辑</Btn>
      </div>
    </div>

    <ElDivider my="!12px"></ElDivider>

    <el-form ref="ruleFormRef" v-loading="loading" label-suffix=":" class="h-full">
      <el-row :gutter="30" class="h-full">
        <el-col :span="6">
          <el-form-item label="类型">
            <el-tag type="warning">{{ get(role, 'type', '') }}</el-tag>
          </el-form-item>
          <el-form-item label="归属">
            <el-tag>{{ get(roleCategoryMap, get(role, 'category', '')) }}</el-tag>
          </el-form-item>
          <el-form-item label="角色名称" prop="name">
            {{ get(role, 'name', '') }}
          </el-form-item>
          <el-form-item label="角色描述" prop="remark">
            {{ get(role, 'remark', '') }}
          </el-form-item>
        </el-col>

        <el-col :span="18" class="h-full">
          <el-form-item label="功能权限" prop="permission" class="permission-item">
            <RolePermissionTree
              v-model="permission"
              :role-id="id"
              :show-search-input="false"
              :disabled="true"
            ></RolePermissionTree>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { get, every } from 'lodash-es'
import { useRoute } from 'vue-router'
import { Role } from '@/types/role'
import { findRoleEntity, findRolePermissionEntity } from '@/api/role'
import RolePermissionTree from '@@/role/components/RolePermissionTree.vue'
import { roleCategoryMap } from '@@/role/constants'
import { useRole } from '@@/role'
definePage({
  name: 'role-details',
  props: { id: String },
  meta: {
    title: '角色详情',
    hidden: true
  }
})

const { id } = useRoute().params as { id: string }
const loading = ref<boolean>(false)
const role = ref<Entity<Role> | null>(null)
const permission = ref<Array<string>>([])
const showOnlyChecked = ref<boolean>(false)

const { toRoleEdit } = useRole()

const loadData = async () => {
  loading.value = true
  const [roleData, permissionsData] = await Promise.all([
    findRoleEntity(id),
    findRolePermissionEntity(id)
  ])
  loading.value = false
  const flag = every([roleData, permissionsData], { success: true })
  if (flag) {
    role.value = roleData.data
    permission.value = permissionsData.data.map((o: any) => o.permission.id)
  }
}

loadData()
</script>

<style lang="scss" scoped>
.permission-item {
  height: 100%;
  border-left: 1px solid var(--el-border-color);
  padding-left: 10px;
  :deep(.el-form-item__content) {
    height: calc(100% - 30px);
  }
}
</style>
