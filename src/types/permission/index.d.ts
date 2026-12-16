export interface Permission {
  /** 权限名称 */
  name: string
  /** 权限编码 */
  code: string
  /** 父权限编码 */
  parentCode: string
  /** 备注 */
  remark?: string
}
