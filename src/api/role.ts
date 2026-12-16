import type { Role, RoleCategory, RolePermission, RoleType } from '@/types/role'
import type { DataResponse, Pager } from '@angelyeast/types'

/**
 * 查询系统默认角色
 */
export const getDefaultRoles = (data: { category: RoleCategory } & Partial<Pager>) =>
  SQMS.post<DataResponse<Entity<Role>[]>>('/role/getDefaultRoles', data)

export type RoleSearchParams = {
  /** 角色归属 */
  category?: RoleCategory
  /** 角色类型 */
  type?: RoleType
}
export const findPageByMap = (data: RoleSearchParams & Partial<Pager>) =>
  SQMS.post<DataResponse<Entity<Role>[]>>('/role/findPageByMap', data)

/**
 * 查询角色
 * @param id
 */
export const findRoleEntity = (id: string) =>
  SQMS.post<DataResponse<Entity<Role>>>('/role/findByMap', { id })

/**
 * 查询当前租户下指定账号的角色列表
 * @param accountId
 */
export const findByAccountId = (accountId: string) =>
  SQMS.post('/role/findByAccountId', { accountId })

/**
 * 创建
 */
export const saveByEntity = (
  data: PartialBy<Pick<Role, 'name' | 'type' | 'category' | 'remark'>, 'remark'>
) => SQMS.post('/role/saveByMap', data)

/** 查询用户角色列表 */
export const findRolesByUserCode = (code: string) =>
  SQMS.post('/role/findByEmployeeCode', { employeeCode: code })

/**
 * 更新
 */
export const updateByEntity = (data: PartialBy<Role, 'remark'>) => SQMS.post('/role/update', data)

/**
 * 修改角色权限是操作角色和权限关联表，全删全加，｛"roleId":"123","permissionIdList":"[id,id,id]"｝
 */
export const saveRolePermission = (data = {}) => SQMS.post('/rolePermission/saveByMap', data)

/** 删除 */
export const deleteById = (id: string) => SQMS.post('/role/deleteById', { id })

/** 获取角色类型枚举(account,member) */
export const getTypeList = () => SQMS.post('/role/getTypeList', {})

/** 获取状态枚举 */
export const getStatusList = () => SQMS.post('/role/getStatusList', {})

// 查询角色权限来源
export const getRolePermissionList = (data = {}) => SQMS.post('/shopAccountRole/getAccounts', data)
// 查询权限下所有的角色
export const findPermissionSourceRole = (data = {}) =>
  SQMS.post('/rolePermission/getRolePermissionList', data)

/**
 * 查询角色权限
 */
export const findRolePermissionEntity = (roleId: string) =>
  SQMS.post<DataResponse<Entity<RolePermission>[]>>('/rolePermission/findPageByMap', {
    page: 1,
    rows: 1000,
    role: roleId
  })
