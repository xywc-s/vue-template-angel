<template>
  <vxe-modal ref="modalRef" v-model="visible" title="查看人员" width="1000px" height="80vh">
    <VxeGrid ref="tableRef" v-bind="tableOptions">
      <template #name="{ row }">
        <UserInfo :value="row.code">
          <el-link type="primary" style="font-size: 12px">{{ row.name }}</el-link>
        </UserInfo>
      </template>
      <template #status="{ row }">
        <StatusTag :status="row.status"></StatusTag>
      </template>
    </VxeGrid>
  </vxe-modal>
</template>

<script setup lang="ts">
import { validParams, useTable, arrayMerge } from '@angelyeast/repository'
import { fields } from '@@/role/constants'
import { findPageByMap } from '@/api/role'

const props = defineProps<{
  roleId?: string
}>()

const visible = defineModel<boolean>({ default: false })
const modalRef = useTemplateRef('modalRef')
const tableRef = useTemplateRef('tableRef')

const { Table, tableOptions } = useTable()
Table.setColumns(
  arrayMerge<any>('field', fields, [
    {
      field: 'code',
      width: 90
    },
    {
      field: 'name',
      width: 80,
      slots: {
        default: 'name'
      }
    },
    {
      field: 'roleName',
      minWidth: 140
    },
    {
      field: 'loginDate',
      width: 140
    },
    {
      field: 'mobile',
      width: 110
    },
    {
      field: 'customerCount',
      width: 110
    },
    {
      field: 'workWeChatCode',
      width: 95
    },
    {
      field: 'status',
      width: 80,
      slots: {
        default: 'status'
      }
    },
    {
      field: 'type',
      width: 80
    }
  ])
)
Table.setQuery(findPageByMap, {
  onBefore: (params: any) => {
    if (props.roleId) {
      params.roleId = props.roleId
    }
    return validParams(params)
  },
  onSuccess: ({ data, total }) => {
    tableOptions.data = data
    tableOptions.pagerConfig!.total = total
  }
})
Table.resize(tableRef)

defineExpose({
  $modal: modalRef
})
</script>
