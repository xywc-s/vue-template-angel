export type RoleCategory = 'employee' | 'member'
export type RoleType = '一般角色' | '默认角色'

export interface Role {
  /** 角色编号 */
  code: string
  /** 角色名称 */
  name: string
  /** 角色类型 */
  type: RoleType
  /** 角色归属 */
  category: RoleCategory
  /** 角色状态 */
  status: string
  /** 角色备注 */
  remark: string
}

export interface RolePermission {
  /** 角色id */
  role: string
  /** 权限id */
  permission: string
}
