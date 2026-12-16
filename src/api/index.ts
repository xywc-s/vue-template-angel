import { assign } from 'lodash-es'
import * as Role from '@/api/role'
import * as Permission from '@/api/permission'
import * as User from '@/api/user'
import * as Department from '@/api/department'
import * as DepartmentUser from '@/api/departmentEmployee'
import SERVICE from '@/plugins/service/request'

const API = assign(SERVICE, {
  Role,
  Permission,
  User,
  Department,
  DepartmentUser
})

export default API
