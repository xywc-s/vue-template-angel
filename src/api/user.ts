import { useToken } from '@angelyeast/micro-frontend'
import { Auth } from '@angelyeast/service'
import type { AngelResponse, DataResponse } from '@angelyeast/types'

/**
 * 获取当前用户所属人员列表信息
 */
export const findPageByMap = (data = {}) => SQMS.post('/user/findPageByCurrentUser', data)

type UserSuperiorParams = {
  employeeCode: string
  superiorCode: string | null
}
/**
 * 设置用户上级
 * @description
 * superior 为 null 时，取消上级关系
 * 保存和更新用户上级关系
 */
export const updateUserSuperior = (data: UserSuperiorParams[]) =>
  SQMS.post('/tenantEmployee/setSuperior', data)

/**
 * 刷新子应用token
 * @param tenantCode 租户编码
 * @returns 刷新后的token
 */
export const tokenRefresh = async (tenantCode = '') => {
  const {
    data: { accessToken }
  } = await SQMS.post<DataResponse<{ accessToken: string }>>(
    '/common/tokenRefresh',
    { tenantCode },
    {
      tokenConfig: {
        extract: (res) => res.data.data.accessToken
      },
      headers: {
        Authorization: useToken().getAccessToken()
      }
    }
  )
  if (accessToken) return accessToken
  return ''
}

/**
 * 批量更新用户角色
 */
export const updateUserRole = (data: { roleIds: string[]; employeeCode: string }[]) =>
  SQMS.post('/tenantEmployeeRole/save', data)

/** 中台用户列表查询 */
export const findUserNames = (data = {}) => Auth.post<AngelResponse>('/user/findUserNames', data)
