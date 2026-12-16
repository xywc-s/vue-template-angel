<template>
  <el-select
    v-model="modelValue"
    :loading="loading"
    placeholder="请选择"
    filterable
    clearable
    v-bind="$attrs"
  >
    <el-option
      v-for="item in options"
      :key="item.id"
      :label="item.name"
      :value="item.id"
      :disabled="item.code === 'SUPER'"
    ></el-option>
  </el-select>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { pick } from 'lodash-es'
import { useRoleList } from '@@/role'
import type { RoleCategory, RoleType } from '@/types/role'

type Props = {
  /** 角色归属 */
  category?: RoleCategory
  /** 角色类型 */
  type?: RoleType
}
const props = defineProps<Props>()
const modelValue = defineModel<string | string[]>({ default: '' })

const loading = ref(false)
const options = useRoleList(pick(props, ['category', 'type']))
</script>
