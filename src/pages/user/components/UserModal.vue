<template>
  <VxeModal
    v-model="dialogVisible"
    :title="`${!userCode ? '新增' : '编辑'}员工`"
    width="520px"
    show-footer
    :loading="loading"
    :show-close="!loading"
    @show="loadData"
    @close="onClose"
  >
    <template #default>
      <el-form
        ref="ruleFormRef"
        :model="ruleForm"
        :rules="rules"
        label-width="auto"
        status-icon
        class="max-h-40vh overflow-y-auto"
      >
        <el-form-item label="人员" prop="userList">
          <div v-if="!userCode" class="w-full flex items-start justify-between">
            <SecurityUserSelect
              :model-value="ruleForm.userList"
              multiple
              class="flex-1"
              @change="(val) => (ruleForm.userList = val)"
            ></SecurityUserSelect>
            <el-button class="flex-none ml-10px" @click="handleChooseUser">批量选择</el-button>
          </div>
          <UserInfo v-if="!isEmpty(userInfo)" :value="userInfo.code" custom />
        </el-form-item>
        <el-form-item label="所属部门" prop="departmentId">
          <DepartmentSelect v-model="ruleForm.departmentId"></DepartmentSelect>
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-radio-group v-model="ruleForm.type">
            <el-radio value="领导">领导</el-radio>
            <el-radio value="员工">员工</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="角色" prop="roleIds">
          <RoleSelect v-model="ruleForm.roleIds" multiple category="employee"></RoleSelect>
        </el-form-item>
        <el-form-item label="上级领导" prop="superior">
          <UserSelect
            :model-value="ruleForm.superior"
            @change="(val) => (ruleForm.superior = val)"
          ></UserSelect>
        </el-form-item>
      </el-form>

      <SecurityUserPicker
        v-model:visible="userPickerVisible"
        @confirm="handleConfirmUser"
      ></SecurityUserPicker>
    </template>

    <template #footer>
      <el-space>
        <el-button :loading="loading" type="primary" @click="handleConfirm">确定</el-button>
      </el-space>
    </template>
  </VxeModal>
</template>

<script setup lang="ts">
import { FormInstance, FormRules } from 'element-plus'
import { findIndex, isEmpty, pick } from 'lodash-es'
import { useFilters, useNotify } from '@angelyeast/repository'
import { saveUsers, getEmployeeByCode } from '@/api/departmentEmployee'
import { updateUserRole } from '@/api/user'
import RoleSelect from '@@/role/components/RoleSelect.vue'
import DepartmentSelect from '@@/department/components/DepartmentSelect.vue'
import SecurityUserPicker from '@@/user/components/SecurityUserPicker.vue'
import SecurityUserSelect from '@@/user/components/SecurityUserSelect.vue'
import UserSelect from '@@/user/components/UserSelect.vue'
import { findRolesByUserCode } from '@/api/role'
import type { UserInfo } from '@angelyeast/model'

type Props = {
  departmentId?: string
  userCode?: string
}
const props = withDefaults(defineProps<Props>(), {
  departmentId: '',
  userCode: ''
})
const emits = defineEmits<{
  confirm: []
}>()

const dialogVisible = defineModel('visible', { default: false })

const loading = ref(false)
const userInfo = ref<any>(null)
const userRole = ref<any[]>([])

const userPickerVisible = ref(false)

interface RuleForm {
  departmentId: string
  type: string
  userList: any[]
  roleIds: string[]
  superior?: UserInfo
}
const ruleFormRef = ref<FormInstance>()
const [ruleForm, resetForm] = useFilters<RuleForm>({
  departmentId: '',
  type: '员工',
  userList: [],
  roleIds: [],
  superior: undefined
})

const rules = reactive<FormRules<RuleForm>>({
  userList: [{ required: true, message: '必填', trigger: 'blur' }],
  departmentId: [{ required: true, message: '必填', trigger: 'change' }],
  type: [{ required: true, message: '必填', trigger: 'change' }]
})

const handleChooseUser = () => {
  userPickerVisible.value = true
}
const handleConfirmUser = (datas: any[]) => {
  const newRecords = datas.filter(
    (record) =>
      findIndex(ruleForm.value.userList, function (user) {
        return user.code === record.code
      }) < 0
  )
  console.log('🚀 ~ handleConfirmUser ~ newRecords:', newRecords)
  if (newRecords.length > 0) {
    ruleForm.value.userList = [...ruleForm.value.userList, ...newRecords]
  }
}

/* 确定 */
const handleConfirm = () => {
  if (!ruleFormRef.value) return
  ruleFormRef.value.validate(async (valid) => {
    if (!valid) return
    const params = ruleForm.value.userList.map((o) => ({
      departmentId: ruleForm.value.departmentId,
      employeeCode: o.code,
      type: ruleForm.value.type
    }))
    loading.value = true
    const { success, message } = await saveUsers(params)
    loading.value = false
    message && useNotify(message, success ? 'success' : 'error')
    if (success) {
      const roleParams = ruleForm.value.userList.map((o) => ({
        employeeCode: o.code,
        roleIds: ruleForm.value.roleIds
      }))

      const superiorCode = ruleForm.value.superior?.code || null
      const superiorParams = ruleForm.value.userList.map((o) => ({
        employeeCode: o.code,
        superiorCode
      }))
      message && useNotify(message, success ? 'success' : 'error')
      const [{ success: roleSuccess }, { success: superiorSuccess }] = await Promise.all([
        updateUserRole(roleParams),
        SQMS.User.updateUserSuperior(superiorParams)
      ])
      if (roleSuccess && superiorSuccess) {
        useNotify('保存成功', 'success')
        emits('confirm')
        dialogVisible.value = false
      }
    }
  })
}

/* 取消 */
const onClose = () => {
  userInfo.value = null
  userRole.value = []
  resetForm()
}

const loadData = async () => {
  const code = props.userCode || ''
  ruleForm.value.departmentId = props.departmentId || ''
  if (!code) return
  loading.value = true
  const resArr = await Promise.all([getEmployeeByCode(code), findRolesByUserCode(code)]).finally(
    () => {
      loading.value = false
    }
  )
  if (resArr[0].success) {
    const data = resArr[0].data
    userInfo.value = resArr[0].data
    ruleForm.value.departmentId = data.departmentId
    ruleForm.value.type = data.type
    ruleForm.value.userList = [pick(data, ['id', 'code', 'name'])]
    ruleForm.value.superior = data.superiorCode
      ? ({
          code: data.superiorCode,
          id: data.superiorId,
          name: data.superiorName
        } as UserInfo)
      : undefined
  }
  if (resArr[1].success) {
    userRole.value = resArr[1].data
    ruleForm.value.roleIds = resArr[1].data.map((o) => o.id)
  }
}
</script>
