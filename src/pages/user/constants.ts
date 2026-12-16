import type { VxeGridPropTypes } from 'vxe-table'

export const UserColumns: VxeGridPropTypes.Columns = [
  {
    type: 'checkbox',
    width: 45
  },
  {
    type: 'seq',
    title: '序号',
    width: 50
  },
  {
    field: 'name',
    title: '姓名',
    width: 120
  },
  { field: 'code', title: '编码', width: 80 },
  { field: 'superiorName', title: '上级领导', width: 80 },
  { field: 'phone', title: '手机号码', width: 100 },
  { field: 'departmentFullName', title: '部门名称' },
  { field: 'wechatId', title: '企微ID', width: 70 },
  { field: 'userType', title: '类型', width: 70 },
  { field: 'roleNames', title: '角色', slots: { default: 'roleNames' } },
  { field: 'status', title: '状态', width: 70 },
  {
    field: 'operate',
    width: 200,
    title: '操作',
    fixed: 'right',
    slots: {
      default: 'operate'
    }
  }
]
