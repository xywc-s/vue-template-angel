<template>
  <el-select
    v-model="modelValue"
    :loading="loading"
    clearable
    filterable
    remote
    value-key="code"
    tag-type="primary"
    :reserve-keyword="false"
    remote-show-suffix
    :remote-method="remoteMethod"
    placeholder="人员姓名/编码"
    v-bind="$attrs"
  >
    <el-option v-for="item in options" :key="item.code" :value="item" :label="item.name">
      <div class="flex-center-between">
        <div>
          <span>{{ item.name }}</span>
          <span v-if="item?.departmentName">[{{ item.departmentName }}]</span>
        </div>
        <div color="gray-500" text="0.9em">{{ item.code }}</div>
      </div>
    </el-option>
  </el-select>
</template>

<script setup lang="ts">
import { Auth } from '@angelyeast/service'
import { difference, isArray, isEmpty } from 'lodash-es'
import type { UserInfo } from '@angelyeast/model'
defineOptions({ name: 'SecurityUserSelect' })
type ValueType = UserInfo | UserInfo[] | undefined

const loading = ref(false)
const options = ref<UserInfo[]>([])

const modelValue = defineModel<ValueType>()
const loadDatas = async (val: UserInfo[]) => {
  const codes = val.map((o) => o?.code)
  const optionCodes = options.value.map((o) => o.code)
  const addCodes = difference(codes, optionCodes)
  if (addCodes.length) {
    const { rows, success } = await Auth.User.findUserByCodes(addCodes)
    if (success) {
      options.value = options.value.concat(rows)
    }
  }
}

/* 远程搜索 */
const remoteMethod = async (searchValue?: string) => {
  searchValue = searchValue?.trim()
  if (!searchValue) return []
  loading.value = true
  const { success, rows } = await Auth.User.findUserList({ data: searchValue })
  loading.value = false
  if (success) {
    options.value = rows
  }
}

watch(modelValue, (val) => !isEmpty(val) && loadDatas(isArray(val) ? val : [val]))
</script>
