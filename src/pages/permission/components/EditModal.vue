<template>
  <vxe-modal
    v-model="dialogVisible"
    show-footer
    width="400px"
    :show-close="!loading"
    v-bind="modalProps"
    @close="onCancel"
  >
    <template #default>
      <el-form ref="ruleFormRef" :model="ruleForm" :rules="rules" status-icon>
        <el-form-item label="权限归属">
          <el-tag>{{ get(roleCategoryMap, ruleForm.category) }}</el-tag>
        </el-form-item>
        <el-form-item v-if="ruleForm.parentCode" label="父权限编码">
          <el-tag>{{ ruleForm.parentCode }}</el-tag>
        </el-form-item>
        <el-form-item label="权限名称" prop="name">
          <el-input v-model="ruleForm.name" placeholder="" />
        </el-form-item>
        <el-form-item v-if="id" label="权限编码" prop="code">
          <el-input v-model.trim="ruleForm.code" placeholder="" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="ruleForm.remark" placeholder="" />
        </el-form-item>
      </el-form>
    </template>

    <template #footer>
      <el-space>
        <el-button :disabled="loading" @click="onCancel">取消</el-button>
        <el-button :loading="loading" type="primary" @click="onSubmit">确定</el-button>
      </el-space>
    </template>
  </vxe-modal>
</template>

<script setup lang="ts">
import { get, pick, set } from 'lodash-es'
import { useFilters, useNotify } from '@angelyeast/repository'
import { findById, saveByEntity, updateByEntity } from '@/api/permission'
import { roleCategoryMap } from '@@/role/constants'
import type { FormInstance, FormRules } from 'element-plus'
import type { RoleCategory } from '@/types/role'
import type { VxeModalProps } from 'vxe-pc-ui'

type Props = {
  /** 权限归属 */
  category: RoleCategory
  /** 父权限编码 */
  parentCode: string
  /** 弹窗属性 */
  modalProps: VxeModalProps
  /** 权限ID */
  id?: string
}
const props = defineProps<Props>()
const emits = defineEmits<{
  confirm: []
}>()

const dialogVisible = defineModel<boolean>({ default: false })

watch(dialogVisible, async (val) => {
  if (val && props.id) {
    loadData(props.id)
  } else {
    ruleForm.value.parentCode = props.parentCode
    ruleForm.value.category = props.category
  }
})

const loading = ref<boolean>(false)
const datas = ref<any>({})
const ruleFormRef = ref<FormInstance>()
const [ruleForm, resetForm] = useFilters({
  name: '',
  code: '',
  category: '',
  parentCode: '',
  remark: '',
  status: ''
})
const rules = reactive<FormRules>({
  name: [
    {
      required: true,
      message: '必填',
      trigger: 'blur'
    }
  ],
  code: [
    {
      validator: (rule: any, value: any, callback: any) => {
        if (props.id && value === '') {
          callback(new Error('必填'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  parentCode: [
    {
      required: true,
      message: '必填',
      trigger: 'blur'
    }
  ]
})

/* 确认 */
const onSubmit = async () => {
  if (!ruleFormRef.value) return
  await ruleFormRef.value.validate(async (valid, fields) => {
    if (valid) {
      let params = pick(ruleForm.value, ['name', 'parentCode', 'category', 'remark'])
      if (props.id) {
        params = { ...datas.value, ...ruleForm.value }
      }
      const func = props.id ? updateByEntity : saveByEntity
      loading.value = true
      const { success } = await func(params)
      loading.value = false
      if (success) {
        useNotify('保存成功', 'success')
        onCancel()
        emits('confirm')
      }
    } else {
      console.log('error submit!', fields)
    }
  })
}

/* 取消 */
const onCancel = () => {
  dialogVisible.value = false
  datas.value = {}
  resetForm()
}

const loadData = async (id: string) => {
  const { success, data } = await findById(id)
  if (success) {
    datas.value = data
    nextTick(() => {
      for (const key of Object.keys(ruleForm)) {
        set(ruleForm, key, data[key])
      }
    })
  }
}
</script>
