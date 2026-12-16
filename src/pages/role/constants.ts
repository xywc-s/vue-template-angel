import { get } from 'lodash-es'
import type { Role } from '@/types/role'
import type { VxeGridPropTypes } from 'vxe-table'

export const roleCategoryMap = { employee: '员工', member: '供应商' } as const
export const roleTypes = ['默认角色', '一般角色']

export const fields: VxeGridPropTypes.Columns<Role> = [
  {
    type: 'seq',
    title: '序号',
    width: 50
  },
  {
    field: 'code',
    title: '编号'
  },
  {
    field: 'name',
    title: '名称'
  },
  {
    field: 'type',
    title: '类型'
  },
  {
    field: 'category',
    title: '归属',
    formatter: ({ row }) => get(roleCategoryMap, row.category)
  },
  {
    field: 'status',
    title: '状态',
    slots: {
      default: 'status'
    }
  },
  {
    field: 'remark',
    title: '备注'
  },
  {
    field: 'operate',
    width: 65,
    title: '操作',
    slots: {
      default: 'operate'
    }
  }
]
