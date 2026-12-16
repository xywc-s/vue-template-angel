<template>
  <div class="flex-none flex items-center justify-between">
    <TitleBar :title="`${id === 'new' ? '新增' : '编辑'}角色`"></TitleBar>
    <Btn preset="save" :loading="loading" @click="onConfirm"></Btn>
  </div>

  <ElDivider my="!10px"></ElDivider>

  <div class="table-wrap overflow-x-hidden pb-20px">
    <el-form
      ref="ruleFormRef"
      v-loading="loading"
      :model="ruleForm"
      :rules="rules"
      status-icon
      label-position="top"
      label-suffix=":"
      class="h-full"
    >
      <el-row :gutter="30" class="h-full">
        <el-col :span="6">
          <el-form-item label="类型" label-position="left">
            <el-tag type="warning">{{ type }}</el-tag>
          </el-form-item>
          <el-form-item label="归属" label-position="left">
            <el-tag>{{ get(roleCategoryMap, category) }}</el-tag>
          </el-form-item>
          <el-form-item label="角色名称" prop="name">
            <el-input v-model="ruleForm.name" />
          </el-form-item>
          <el-form-item label="角色描述" prop="remark">
            <el-input v-model="ruleForm.remark" :rows="4" type="textarea" />
          </el-form-item>
        </el-col>

        <el-col :span="18" class="h-full">
          <el-form-item label="功能权限" prop="permission" class="permission-item">
            <RolePermissionTree
              v-model="ruleForm.permissionCodeList"
              :category="category"
            ></RolePermissionTree>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { useConfirm, useFilters, useNotify } from '@angelyeast/repository'
import { get } from 'lodash-es'
import { findRoleEntity, saveByEntity, updateByEntity, saveRolePermission } from '@/api/role'
import { useTagViews } from '@/stores/tagView'
import { Role, type RoleCategory, type RoleType } from '@/types/role'
import RolePermissionTree from '@@/role/components/RolePermissionTree.vue'
import { roleCategoryMap } from '@@/role/constants'
import { findPermissionsByRoleId } from '@/api/permission'
import type { FormInstance, FormRules } from 'element-plus'

definePage({
  name: 'role-edit',
  props: { id: String },
  meta: {
    title: '设置角色',
    hidden: true
  }
})

const route = useRoute()
const router = useRouter()
const tagsViewStore = useTagViews()

const { id } = route.params as { id: string }
const isEditMode = computed<boolean>(() => id !== 'new')
console.log('🚀 ~ id:', id)
const type: RoleType = '默认角色'
const category = computed<RoleCategory>(() => (route.query.category as RoleCategory) || 'employee')

const loading = ref<boolean>(false)
const datas = ref<Role>()

const ruleFormRef = ref<FormInstance>()
const [ruleForm] = useFilters({
  name: '',
  remark: '',
  permissionCodeList: [] as Array<string>
})

const rules = reactive<FormRules>({
  name: [
    {
      required: true,
      message: '必填',
      trigger: 'blur'
    }
  ],
  permissionIdList: [
    {
      type: 'array',
      required: true,
      message: '必填',
      trigger: 'change'
    }
  ]
})

/* 确认 */
const onConfirm = async () => {
  if (!ruleFormRef.value) return
  await ruleFormRef.value.validate(async (valid, fields) => {
    if (!valid) return console.log('error submit!', fields)
    useConfirm(() => {}, {
      showClose: false,
      message: '确认保存？',
      beforeClose: async (action, instance, done) => {
        if (action !== 'confirm') return done()
        instance.confirmButtonLoading = true
        instance.cancelButtonLoading = true

        const { name, remark, permissionCodeList } = ruleForm.value
        const params = {
          ...datas.value,
          name,
          type,
          category: category.value,
          remark
        } as Role
        const func = id === 'new' ? saveByEntity : updateByEntity
        const { success, message, data } = await func(params)
        if (!success) {
          useNotify(message || '保存失败', 'error')
          done()
        }
        const res = await saveRolePermission({
          roleId: data.id,
          permissionCodeList
        })
        if (!res.success) {
          useNotify(res.message || '保存失败', 'error')
          done()
        }
        useNotify('保存成功', 'success')
        if (id === 'new') {
          await tagsViewStore.delView(route.path)
          router.push({
            name: 'role-details',
            params: { id: data.id }
          })
        } else {
          loadDatas()
        }
        done()
        instance.confirmButtonLoading = false
        instance.cancelButtonLoading = false
      }
    })
  })
}

const loadDatas = async () => {
  loading.value = true
  const [
    { success: roleSuccess, data: roleData },
    { success: permissionsSuccess, data: permissionsData }
  ] = await Promise.all([findRoleEntity(id), findPermissionsByRoleId(id)])
  loading.value = false
  const flag = roleSuccess && permissionsSuccess
  if (flag) {
    datas.value = roleData
    if (!datas.value) return
    ruleForm.value.permissionCodeList = permissionsData.map((o) => o.code)
    ruleForm.value.name = datas.value.name
    ruleForm.value.remark = datas.value.remark
  }
}

onMounted(() => {
  if (isEditMode.value) loadDatas()
})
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
