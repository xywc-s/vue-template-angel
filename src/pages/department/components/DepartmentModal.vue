<template>
  <vxe-modal
    v-model="dialogVisible"
    :title="`${!id ? '新增' : '编辑'}部门`"
    show-footer
    :show-close="!loading"
    @show="() => loadData()"
    @close="onCancel"
  >
    <template #default>
      <el-form ref="ruleFormRef" :model="ruleForm" :rules="rules" label-width="auto" status-icon>
        <el-form-item label="部门名称" prop="name">
          <el-input v-model="ruleForm.name" clearable placeholder="请输入部门名称" />
        </el-form-item>
        <el-form-item v-if="ruleForm.parentCode !== '0'" label="上级部门" prop="parentCode">
          <DepartmentSelect
            ref="departmentSelectRef"
            v-model="ruleForm.parentCode"
            node-key="code"
            :disabled="Boolean(parentCode)"
          ></DepartmentSelect>
        </el-form-item>
      </el-form>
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
import { FormInstance } from 'element-plus'
import { useFilters, useNotify } from '@angelyeast/repository'
import { findById, saveEntity, updateEntity } from '@/api/department'
import DepartmentSelect from '@@/department/components/DepartmentSelect.vue'

type Props = {
  id: string
  parentCode?: string
}
const props = withDefaults(defineProps<Props>(), {
  id: '',
  parentCode: ''
})
const emits = defineEmits<{
  (e: 'refresh'): void // 刷新部门列表
}>()

const dialogVisible = defineModel<boolean>({ default: false })
const departmentSelectRef = ref()

const loading = ref(false)
const datas = ref({})

const ruleFormRef = ref<FormInstance>()
const [ruleForm, resetForm] = useFilters({
  name: '',
  parentCode: ''
})

const rules = reactive({
  name: [{ required: true, message: '必填', trigger: 'blur' }]
})

/* 确定 */
const handleConfirm = async () => {
  if (!ruleFormRef.value) return
  await ruleFormRef.value.validate(async (valid, fields) => {
    if (valid) {
      const func = props.id ? updateEntity : saveEntity
      const params = props.id
        ? { id: props.id, name: ruleForm.value.name }
        : {
            name: ruleForm.value.name,
            parentCode: props.parentCode || ruleForm.value.parentCode || null
          }
      const { success, message } = await func(params)
      message && useNotify(message, success ? 'success' : 'error')
      if (success) {
        onCancel()
        emits('refresh')
        departmentSelectRef.value && departmentSelectRef.value.loadData()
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

const loadData = async (id = props.id) => {
  if (props.parentCode) {
    nextTick(() => {
      ruleForm.value.parentCode = props.parentCode
    })
  }

  if (id) {
    loading.value = true
    const { success, data } = await findById({ id })
    loading.value = false
    if (success) {
      datas.value = data
      nextTick(() => {
        ruleForm.value.name = data.name
        ruleForm.value.parentCode = props.parentCode
      })
    }
  }
}
</script>
