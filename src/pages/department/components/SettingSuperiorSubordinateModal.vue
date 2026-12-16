<template>
  <vxe-modal
    v-model="dialogVisible"
    title="权限设置"
    show-footer
    :show-close="!loading"
    width="800px"
    @close="onCancel"
  >
    <template #default>
      <el-form ref="ruleFormRef" :model="ruleForm" :rules="rules" status-icon label-width="100px">
        <el-form-item label="授权人" prop="manager">
          <UserInput v-model="ruleForm.manager" class="w-full"></UserInput>
        </el-form-item>
        <el-form-item label="可查看人员" prop="users">
          <div class="w-full flex items-start justify-between">
            <UserInput
              v-model="ruleForm.users"
              multiple
              class="flex-1"
              collapse-tags
              collapse-tags-tooltip
              :max-collapse-tags="6"
            ></UserInput>
            <el-button class="flex-none ml-10px" @click="userPickerVisible = true">
              批量选择
            </el-button>
          </div>
        </el-form-item>
      </el-form>

      <UserPicker v-model:visible="userPickerVisible" @confirm="handleConfirmUser"></UserPicker>
    </template>

    <template #footer>
      <el-space>
        <el-button :disabled="loading" @click="onCancel">取消</el-button>
        <el-button :loading="loading" type="primary" @click="handleConfirm">确定</el-button>
      </el-space>
    </template>
  </vxe-modal>
</template>

<script setup lang="ts">
import { findIndex, isEmpty } from 'lodash-es'
import { FormInstance, FormRules } from 'element-plus'
import { useFilters, useNotify } from '@angelyeast/repository'
import { saveManagerUser } from '@/api/departmentEmployee'
type Props = {
  datas: {
    code: string
    name: string
    users: any[]
  }
}
const props = defineProps<Props>()
const emits = defineEmits<{
  confirm: []
}>()

const dialogVisible = defineModel<boolean>('visible')

const loading = ref(false)

const ruleFormRef = ref<FormInstance>()
type Form = {
  manager?: { code: string; name: string }
  users: any[]
}
const [ruleForm, resetForm] = useFilters<Form>({
  manager: undefined,
  users: []
})
const rules = reactive<FormRules>({
  manager: [
    { required: true, message: '必填', trigger: 'blur' },
    {
      validator(rule: any, value: any, callback: any) {
        if (findIndex(ruleForm.value.users, { code: value.code }) > -1) {
          callback(new Error('上下级不允许有相同人员'))
        } else {
          callback()
        }
      }
    }
  ],
  users: [
    { required: true, message: '必填', trigger: 'blur' },
    {
      validator(rule: any, value: any, callback: any) {
        if (!value?.length) {
          callback(new Error('必填'))
        } else {
          callback()
        }
      }
    }
  ]
})

const userPickerVisible = ref(false)
const handleConfirmUser = (datas: any[]) => {
  ruleForm.value.users = isEmpty(ruleForm.value.manager)
    ? datas
    : datas.filter((o) => o.code !== ruleForm.value.manager!.code)
}

/* 确定 */
const handleConfirm = async () => {
  if (!ruleFormRef.value) return
  await ruleFormRef.value.validate(async (valid, fields) => {
    if (valid) {
      const params = {
        managerCode: ruleForm.value.manager?.code,
        userCodes: ruleForm.value.users.map((o) => o.code)
      }
      const { success } = await saveManagerUser(params)
      if (success) {
        useNotify('保存成功', 'success')
        emits('confirm')
        onCancel()
      }
    } else {
      console.log('error submit!', fields)
    }
  })
}

/* 取消 */
const onCancel = () => {
  dialogVisible.value = false
  resetForm()
}

watch(dialogVisible, async (val) => {
  if (val && !isEmpty(props.datas)) {
    const { code, name, users } = props.datas
    nextTick(() => {
      ruleForm.value.manager = { code, name }
      ruleForm.value.users = users
    })
  }
})
</script>

<style scoped lang="scss"></style>
