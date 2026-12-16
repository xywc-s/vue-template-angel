<template>
  <el-upload
    v-model:file-list="fileList"
    :accept="accept"
    :auto-upload="true"
    :disabled="disabled"
    :http-request="handleUpload"
    :limit="limit"
    :list-type="listType"
    :multiple="multiple"
    :on-error="handleError"
    :on-remove="handleRemove"
    :on-success="handleSuccess"
  >
    <slot>
      <el-button type="primary">上传附件</el-button>
    </slot>
  </el-upload>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus'
import { uploadFile } from '@/api/common'
import type { UploadFile, UploadProps, UploadRequestOptions, UploadUserFile } from 'element-plus'

export interface UploadedFile {
  type: string
  url: string
  size: number
  title: string
  suffix: string
}

const props = withDefaults(
  defineProps<{
    modelValue?: UploadedFile[]
    accept?: string
    disabled?: boolean
    limit?: number
    listType?: 'text' | 'picture' | 'picture-card'
    multiple?: boolean
    previewBaseUrl?: string
  }>(),
  {
    modelValue: () => [],
    accept: '',
    disabled: false,
    limit: 1,
    listType: 'text',
    multiple: false,
    previewBaseUrl: SQMS.getInstance().defaults.baseURL
  }
)

const emit = defineEmits<{
  'update:modelValue': [files: UploadedFile[]]
  success: [file: UploadedFile]
  error: [error: Error]
}>()

const fileList = ref<UploadUserFile[]>([])
const uploadedFiles = ref<UploadedFile[]>([])

function getPreviewUrl(url: string): string {
  try {
    return new URL(url, props.previewBaseUrl || window.location.origin).href
  } catch {
    return url
  }
}

watch(
  () => props.modelValue,
  (value) => {
    uploadedFiles.value = [...value]
    fileList.value = value.map((file, index) => ({
      name: `${file.title}${file.suffix}`,
      url: getPreviewUrl(file.url),
      status: 'success',
      uid: index + 1,
      response: file
    }))
  },
  { immediate: true, deep: true }
)

async function handleUpload(options: UploadRequestOptions) {
  const result = await uploadFile(options.file)
  const uploadedFile = result.data?.[0]
  if (!result.success || !uploadedFile) {
    throw new Error(result.message || '文件上传失败')
  }
  return uploadedFile
}

const handleSuccess: UploadProps['onSuccess'] = (response, uploadFile) => {
  const uploadedFile = response as UploadedFile
  uploadFile.url = getPreviewUrl(uploadedFile.url)
  uploadedFiles.value.push(uploadedFile)
  emit('update:modelValue', [...uploadedFiles.value])
  emit('success', uploadedFile)
  ElMessage.success('文件上传成功')
}

const handleRemove = (file: UploadFile) => {
  const url = (file.response as UploadedFile | undefined)?.url || file.url
  const index = uploadedFiles.value.findIndex((item) => item.url === url)
  if (index !== -1) {
    uploadedFiles.value.splice(index, 1)
    emit('update:modelValue', [...uploadedFiles.value])
  }
}

const handleError = (error: Error) => {
  const uploadError = error instanceof Error ? error : new Error('文件上传失败')
  emit('error', uploadError)
  ElMessage.error(uploadError.message)
}
</script>
