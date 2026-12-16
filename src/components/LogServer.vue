<template>
  <vxe-modal v-model="visible" :title="title" width="80%" v-bind="$attrs" @close="destory">
    <div class="content-wrap" style="height: 70vh">
      <vxe-table
        ref="table"
        :loading="loading"
        :data="data"
        height="92%"
        size="mini"
        auto-resize
        align="center"
        :expand-config="{ lazy: true, loadMethod: loadContentMethod }"
      >
        <vxe-column type="seq" width="60" />
        <vxe-column type="expand" width="40">
          <template #content="{ row }">
            <pre v-if="row.detail.startsWith('{')"><code>{{ JSON.parse(row.detail) }}</code></pre>
            <p v-else style="margin: 10px; word-wrap: break-word; word-break: normal">
              {{ row.detail }}
            </p>
          </template>
        </vxe-column>
        <vxe-column field="recordDate" title="保存日期" width="180" />
        <vxe-column field="content" title="内容" align="left" header-align="center" />
        <vxe-column field="userName" title="用户名" width="100">
          <template #default="{ row }">
            <UserInfo v-if="row.userId" :value="row.userId">
              <el-button link type="primary" size="small">
                {{ row.userName }}
              </el-button>
            </UserInfo>
          </template>
        </vxe-column>
        <vxe-column field="type" title="类型" width="80">
          <template #default="{ row }">
            <el-tag v-if="row.type === 'INFO'" type="info" size="small">
              {{ row.type }}
            </el-tag>
            <el-tag v-else-if="row.type === 'ERROR'" type="danger" size="small">
              {{ row.type }}
            </el-tag>
            <el-tag v-else type="warning" size="small">
              {{ row.type }}
            </el-tag>
          </template>
        </vxe-column>
      </vxe-table>

      <vxe-pager
        v-model:current-page="pageParameter.page"
        v-model:page-size="pageParameter.rows"
        perfect
        :total="total"
        size="mini"
        :pager-count="5"
        :page-sizes="[10, 20, 50, 100]"
        :layouts="[
          'PrevJump',
          'PrevPage',
          'Number',
          'NextPage',
          'NextJump',
          'Sizes',
          'FullJump',
          'Total'
        ]"
        @page-change="onPageChange"
      />
    </div>
  </vxe-modal>
</template>

<script setup lang="ts">
import { map, uniq } from 'lodash-es'
import { ElMessage } from 'element-plus'
import { LogServer } from '@angelyeast/service'
import type { Pager } from '@angelyeast/types'
import type { LogParams } from '@angelyeast/service/types/log'

const title = ref('查看日志')
const loading = ref(false)
const visible = ref(false)
const table = ref(null)

const callback = ref(null)
const resolve = ref<((value: any) => void) | null>(null)
const reject = ref<((reason?: any) => void) | null>(null)

const form = reactive<LogParams>({
  collectionName: '',
  id: ''
})

const pageParameter = reactive({
  rows: 20,
  page: 1
})

const data = ref([])
const total = ref(0)

const query = computed(() => {
  const params = {
    ...form,
    ...pageParameter
  }
  return Object.keys(params).reduce((all, key) => {
    if (params[key] && params[key] !== 0) {
      all[key] = params[key]
    }
    return all
  }, {}) as LogParams & Pager
})

const show = (options: LogParams, cb) => {
  resetLog()
  if (!options.collectionName || !options.id) {
    ElMessage.error('collectionName和id必填')
    destory()
    return
  }

  form.collectionName = options.collectionName
  form.id = options.id

  visible.value = true
  loadDatas()

  if (cb && typeof cb === 'function') {
    callback.value = cb
  } else {
    return new Promise((_resolve, _reject) => {
      resolve.value = _resolve
      reject.value = _reject
    })
  }
}

const close = () => {
  visible.value = false
}

const destory = () => {
  resolve.value = null
  reject.value = null
  callback.value = null
}

const loadUserName = async (rows) => {
  const userIds = uniq(map(rows, 'userId')).join(',')
  if (!userIds) return rows

  try {
    const res = await SQMS.User.findUserNames({ ids: userIds })
    if (res.success) {
      return rows.map((item) => ({
        ...item,
        userName: res.rows.find((user) => user.id === item.userId)?.name || ''
      }))
    }
    ElMessage.error(res.message)
    return false
  } catch (error) {
    ElMessage.error('加载用户信息失败')
    return false
  }
}

const loadDatas = async () => {
  loading.value = true
  try {
    const res = await LogServer.findLog(query.value)
    if (res.success) {
      total.value = res.total
      if (res.rows?.length) {
        const processedData = await loadUserName(res.rows)
        if (processedData) {
          data.value = processedData
        }
      } else {
        data.value = []
      }
    } else {
      ElMessage.error(res.message)
    }
  } catch (error) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const loadContentMethod = ({ row }) => {
  return LogServer.findDetail({
    id: row._id,
    collectionName: form.collectionName
  })
    .then((res) => {
      if (res.success) {
        row.detail = ['null'].includes(res.rows[0].detail) ? '无相关信息' : res.rows[0].detail
      } else {
        row.detail = '加载失败'
      }
    })
    .catch(() => {
      ElMessage.error('发生了错误')
    })
}

const resetLog = () => {
  pageParameter.page = 1
  pageParameter.rows = 20
  data.value = []
}

const onPageChange = ({ currentPage }) => {
  pageParameter.page = currentPage
  loadDatas()
}

// 暴露方法供外部调用
defineExpose({
  show,
  close,
  destory,
  resetLog
})
</script>
