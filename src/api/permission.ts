import type { Permission } from '@/types/permission'
import type { RoleCategory } from '@/types/role'
import type { DataResponse, Pager } from '@angelyeast/types'

/**
 * 获取当前用户在当前租户下的所有权限
 */
export const getCurrentPermissionList = async () => {
  const { success, data } = await SQMS.post<DataResponse<Entity<Permission>[]>>(
    '/permission/getCurrentPermissionList',
    {}
  )
  const permissionCodes = success ? (data ? data.map((item) => item.code) : []) : []
  return {
    success,
    data,
    permissionCodes
  }
}

/**
 * 获取所有权限
 */
export const findPermissions = <T extends { category: RoleCategory } & Partial<Pager>>(data: T) =>
  SQMS.post<DataResponse<Entity<Permission>[]>>('/permission/findAllByMap', data)

/**
 * 根据id查询单个权限
 */
export const findById = (id: string) =>
  SQMS.post<DataResponse<Entity<Permission>>>('/permission/findById', { id })

/**
 * 新增权限
 */
export const saveByEntity = (data) => SQMS.post('/permission/saveByMap', data)

/**
 * 更新
 */
export const updateByEntity = (data) => SQMS.post('/permission/update', data)

/**
 * 删除
 */
export const deleteByIdList = (idList: string[]) => SQMS.post('/permission/deleteByIdList', idList)

/**
 * 获取权限类型枚举
 */
export const getStatusList = () => SQMS.post('/permission/getStatusList', {})

/** 查询员工账号权限 */
export const findPermissionByAccountCode = (accountCode: string) =>
  SQMS.post<DataResponse<Entity<Permission>[]>>(
    '/permission/getPermissionListAndRoleByAccountCode',
    { accountCode }
  )

export const findPermissionsByRoleId = (roleId: string) =>
  SQMS.post<DataResponse<Entity<Permission>[]>>('/permission/findAllByRole', { roleId })
