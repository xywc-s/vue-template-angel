<template>
  <el-select
    v-model="modelValue"
    :loading="loading"
    clearable
    filterable
    remote
    value-key="code"
    :reserve-keyword="false"
    remote-show-suffix
    :remote-method="remoteMethod"
    placeholder="姓名/编码/电话/邮箱"
    class="w-200px"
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
import { difference, isArray, isEmpty, trim } from 'lodash-es'
import { getUsersWithNullableDept } from '@/api/departmentEmployee'
import type { UserInfo } from '@angelyeast/model'
defineOptions({ name: 'UserSelect' })
type ValueType = UserInfo | UserInfo[] | undefined

const loading = ref(false)
const options = ref<UserInfo[]>([])
const modelValue = defineModel<ValueType>()

const loadDatas = async (val: UserInfo[]) => {
  const codes = val.map((o) => o.code)
  const optionCodes = options.value.map((o) => o.code)
  const addCodes = difference(codes, optionCodes) || []
  if (addCodes.length) {
    const { data, success } = await getUsersWithNullableDept({
      employeeCodes: addCodes,
      page: 1,
      rows: addCodes.length
    })
    if (success) {
      options.value = options.value.concat(data)
    }
  }
}

/* 远程搜索 */
const remoteMethod = async (searchValue?: string) => {
  searchValue = trim(searchValue)
  if (!searchValue) return []
  loading.value = true
  const { success, data } = await getUsersWithNullableDept({
    keyword: searchValue,
    page: 1,
    rows: 20
  })
  loading.value = false
  if (success) {
    options.value = data
  }
}

watch(modelValue, (val) => !isEmpty(val) && loadDatas(isArray(val) ? val : [val]))
</script>
