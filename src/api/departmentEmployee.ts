import type { Pager } from '@angelyeast/types'

type UsersParams = {
  departmentId?: string
  /**
   * 搜索关键词, id,code,name,phone,email
   */
  keyword?: string
}
export const getUsers = (data: UsersParams) => SQMS.post('/departmentEmployee/findEmployees', data)

export const getEmployeeByCode = (code: string) =>
  SQMS.post('/departmentEmployee/getEmployeeByCode', { code })

type SaveUsersParams = {
  departmentId: string
  employeeCode: string
  type: string
}
export const saveUsers = (data: SaveUsersParams[]) =>
  SQMS.post('/departmentEmployee/saveEmployees', data)

/**
 * 修改员工名称
 */
export const updateUserName = (data: { code: string; name: string }) =>
  SQMS.post('/user/update', data)

export const deleteUsers = (data) => SQMS.post('/departmentEmployee/deleteEmployees', data)

type UserWithNullableDept = {
  keyword?: string
  employeeCodes?: string[]
}
/**
 * 查询租户下的所有用户
 */
export const getUsersWithNullableDept = (data: UserWithNullableDept & Pager) =>
  SQMS.post('/departmentEmployee/getEmployeesWithNullableDept', data)

export const findAllManagerUser = (data = {}) => SQMS.post('/managerUser/findAllByMap', data)

export const getManagerUserList = (data = {}) => SQMS.post('/managerUser/findPageByMap', data)

export const saveManagerUser = (data = {}) => SQMS.post('/managerUser/save', data)
