<template>
  <VxeModal
    v-model="visible"
    :loading="modalLoading"
    :title="options.title"
    :width="options.width"
    :mask-closable="false"
    :esc-closable="false"
    :lock-scroll="true"
    :show-close="!isBusy"
    show-footer
    destroy-on-close
  >
    <div style="overflow: hidden">
      <div v-if="showProgress" class="excel-importer-progress">
        <div class="excel-importer-progress__header">
          <span class="excel-importer-progress__title">{{ progressOptions.title }}</span>
          <span v-if="progressInfo.total > 0" class="excel-importer-progress__count">
            {{ progressInfo.current }}/{{ progressInfo.total }}
          </span>
        </div>
        <div v-if="progressInfo.text" class="excel-importer-progress__text">
          {{ progressInfo.text }}
        </div>
        <el-progress
          :percentage="progressInfo.percentage"
          :stroke-width="progressOptions.strokeWidth"
          :show-text="progressOptions.showPercentage"
          :status="progressInfo.status"
        />
      </div>
      <hot-table
        ref="hotTable"
        :license-key="licenseKey"
        :settings="hotTableSetting"
        language="zh-Cn"
      />
    </div>

    <template #footer>
      <el-space>
        <!-- FIXME: 两个功能插件实现 -->
        <!-- <el-button @click="jsonEditor">JSON</el-button> -->
        <el-button :disabled="isBusy" type="info" plain @click="loadExcel">
          <i class="ep-upload"></i>
          <span>导入excel</span>
        </el-button>
        <el-button :disabled="isBusy" :loading="loading" type="primary" @click="confirm">
          <i class="ep-check mr-8px"></i>
          <span>{{ $t('Confirm') }}</span>
        </el-button>
      </el-space>
    </template>
  </VxeModal>
</template>

<script>
import { HotTable } from '@handsontable/vue3'
import { registerAllModules } from 'handsontable/registry'
import { registerLanguageDictionary, zhCN } from 'handsontable/i18n'
import { ElNotification } from 'element-plus'

registerAllModules()
registerLanguageDictionary(zhCN)

export default defineComponent({
  name: 'ExcelImporter',
  components: {
    HotTable
  },
  data() {
    return {
      visible: false,
      loading: false,
      resolve: null,
      reject: null,
      callback: null,
      opt: {},
      licenseKey: generateHandsontableKey(),
      progressState: {
        visible: false,
        current: 0,
        total: 0,
        successCount: 0,
        failedCount: 0,
        percentage: 0,
        status: '',
        text: '',
        currentLabel: ''
      }
    }
  },
  computed: {
    options() {
      return {
        data: [],
        cols: [],
        title: '数据导入',
        width: '80%',
        colHeaders: true,
        tableOptions: {},
        progressOptions: {
          enabled: false,
          title: '处理进度',
          initialText: '',
          showPercentage: true,
          strokeWidth: 14,
          formatText: null
        },
        validFunction: () => {
          return true
        },
        onUploadExcel: (data, loadFunction, uploadExcelInstance, uploadExcelClose) => {
          loadFunction(data)
          uploadExcelClose()
          ElNotification.success({
            message: '成功读取excel文件'
          })
        },
        ...this.opt
      }
    },
    progressOptions() {
      return {
        enabled: false,
        title: '处理进度',
        initialText: '',
        showPercentage: true,
        strokeWidth: 14,
        formatText: null,
        ...this.options.progressOptions
      }
    },
    progressInfo() {
      const total = Number(this.progressState.total || 0)
      const current = Math.min(Number(this.progressState.current || 0), total || 0)
      const percentage =
        total > 0
          ? Math.min(100, Math.round((current / total) * 100))
          : Number(this.progressState.percentage || 0)
      const state = {
        ...this.progressState,
        current,
        total,
        percentage
      }
      const defaultText =
        total > 0 ? `已处理 ${current}/${total} 条` : this.progressOptions.initialText
      const text =
        typeof this.progressOptions.formatText === 'function'
          ? this.progressOptions.formatText(state)
          : state.text || defaultText

      return {
        ...state,
        text
      }
    },
    showProgress() {
      return (
        this.progressOptions.enabled &&
        (this.progressState.visible || Boolean(this.progressOptions.initialText))
      )
    },
    modalLoading() {
      return this.loading && !this.showProgress
    },
    isBusy() {
      return this.loading
    },
    hotTableSetting() {
      const res = {
        width: '100%',
        height: '50vh',
        rowHeaders: true,
        colHeaders: this.options.cols.map((o) => o.title),
        stretchH: 'all',
        filters: true,
        minSpareRows: 1,
        minRows: 100,
        columns: this.options.cols.map((o) => {
          o.data = o.field
          return o
        }),
        ...this.options.tableOptions
      }
      return res
    }
  },
  methods: {
    close() {
      this.visible = false
    },
    closed() {
      this.opt = {}
      this.resolve = null
      this.reject = null
      this.callback = null
      this.resetProgress()
    },
    onClose() {
      this.reject?.('user canceled')
    },
    resetProgress() {
      this.progressState = {
        visible: false,
        current: 0,
        total: 0,
        successCount: 0,
        failedCount: 0,
        percentage: 0,
        status: '',
        text: this.progressOptions.initialText || '',
        currentLabel: ''
      }
    },
    setProgress(progress = {}) {
      if (!this.progressOptions.enabled) {
        return
      }

      const nextState = {
        ...this.progressState,
        ...progress,
        visible: progress.visible ?? true
      }

      if (
        nextState.total > 0 &&
        typeof progress.percentage === 'undefined' &&
        typeof nextState.current !== 'undefined'
      ) {
        nextState.percentage = Math.min(
          100,
          Math.round((Number(nextState.current || 0) / Number(nextState.total || 0)) * 100)
        )
      }

      this.progressState = nextState
    },
    loadData(data) {
      this.$refs.hotTable.hotInstance.loadData(
        data.filter((o) => Object.values(o).some((val) => !!val))
      )
    },
    getData() {
      const fieldArr = this.options.cols.map((o) => o.field)
      const data = this.$refs.hotTable.hotInstance
        .getData()
        .filter((o) => o.some((ele) => !!ele))
        .map((o) => {
          return o.reduce((obj, ele, i) => {
            obj[fieldArr[i]] = ele || ''
            return obj
          }, {})
        })
      return data
    },
    async hotTableValid() {
      return new Promise((resolve) => {
        this.$refs.hotTable.hotInstance.validateCells((valid) => {
          resolve(valid)
        })
      })
    },
    async confirm() {
      if (this.callback) {
        if ((await this.hotTableValid()) && (await this.options.validFunction(this))) {
          const data = this.getData()
          await this.callback(data, this)
        }
      } else {
        if ((await this.hotTableValid()) && (await this.options.validFunction(this))) {
          const data = this.getData()
          this.resolve(data)
        } else {
          this.reject(this)
        }
      }
    },
    destory() {
      this.$el.parentNode?.remove()
    },

    async loadExcel() {
      useAsyncComponent((await import('@/components/UploadExcel.vue')).default).show(
        '上传Excel文件',
        (data, instance, close) => {
          console.log({ data })
          const cols = this.options.cols
          const { results } = data
          const tableData = results.map((o) => {
            return cols.reduce((all, col) => {
              all[col.field] = o[col.field] || o[col.title]
              return all
            }, {})
          })
          this.options.onUploadExcel(tableData, this.loadData, instance, close)
        }
      )
    },
    show(opt = {}, callback) {
      this.opt = opt
      this.resetProgress()
      this.visible = true
      this.$nextTick(() => {
        if (opt.data && opt.data.length > 0) {
          this.loadData(opt.data)
        }
      })
      if (callback && typeof callback === 'function') {
        this.callback = callback
      } else {
        return new Promise((resolve, reject) => {
          this.resolve = resolve
          this.reject = reject
        })
      }
    }

    /* jsonEditor() {
      const data = this.getData()
      this.$codeEditor({ value: JSON.stringify(data, 2, 2) }, (value, instance, close) => {
        this.loadData(JSON.parse(value))
        close()
      })
    } */
  }
})
</script>

<style src="handsontable/dist/handsontable.full.css"></style>
<style lang="scss">
.excel-importer-progress {
  margin-bottom: 12px;
  padding: 12px 16px;
  background: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
}

.excel-importer-progress__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  color: var(--el-text-color-primary);
  font-size: 14px;
  font-weight: 500;
}

.excel-importer-progress__count {
  color: var(--el-color-primary);
  font-variant-numeric: tabular-nums;
}

.excel-importer-progress__text {
  margin-bottom: 10px;
  color: var(--el-text-color-regular);
  font-size: 13px;
  line-height: 1.5;
}

.htContextMenu:not(.htGhostTable) {
  z-index: 3000;
}
</style>
