<template>
  <VxeModal
    v-model="visible"
    :loading="loading"
    :title="title"
    width="400px"
    :show-close="!loading"
    v-bind="$attrs"
    @close="handleClosed"
  >
    <template #default>
      <UploadExcelFile :before-opload="beforeUpload" :uploaded="uploaded"></UploadExcelFile>
    </template>
  </VxeModal>
</template>

<script>
import { isFunction, isString, isObject } from 'lodash-es'
import { VxeModal } from 'vxe-pc-ui'
import UploadExcelFile from '@/components/UploadExcelFile.vue'

export default defineComponent({
  name: 'UploadExcel',
  components: {
    UploadExcelFile,
    VxeModal
  },
  data() {
    return {
      visible: false,
      title: '上传excel文件',
      loading: false,
      beforeUpload: () => true,
      uploaded: () => {}
    }
  },
  methods: {
    setOptions(options) {
      for (const key in this) {
        if (typeof options[key] !== 'undefined') {
          this[key] = options[key]
        }
      }
    },
    handleClosed() {
      this.$el.parentNode.removeChild(this.$el)
    },
    close() {
      this.visible = false
    },

    show(...params) {
      this.visible = true
      if (params.length === 0) {
        return new Promise((resolve) => {
          this.uploaded = (data) => {
            resolve(data)
            this.close()
          }
        })
      } else if (params.length === 1) {
        if (isFunction(params[0])) {
          const uploaded = params[0]
          this.uploaded = (data) => {
            uploaded(data, this, this.close)
          }
          return
        }
        if (isString(params[0])) {
          this.title = params[0]
        } else if (isObject(params[0])) {
          this.setOptions(params[0])
        }
        return new Promise((resolve) => {
          this.uploaded = (data) => {
            resolve(data)
            this.close()
          }
        })
      } else if (params.length === 2) {
        const [options, uploaded] = params
        this.setOptions(options)
        this.uploaded = (data) => {
          uploaded(data, this, this.close)
        }
      } else if (params.length === 3) {
        const [options, beforeUpload, uploaded] = params
        this.setOptions(options)
        this.beforeUpload = beforeUpload
        this.uploaded = (data) => {
          uploaded(data, this, this.close)
        }
      }
    }
  }
})
</script>

<style lang="scss" scoped></style>
