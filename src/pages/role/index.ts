import { deleteById, findPageByMap, type RoleSearchParams } from '@/api/role'
import type { Role } from '@/types/role'

export function useRole() {
  /** 删除角色
   * @param id 角色ID
   * @param onSuccess 删除成功后的回调函数
   */
  const handleRemove = (id: string, onSuccess: () => void) => {
    deleteById(id).then(() => {
      onSuccess()
    })
  }
  return {
    handleRemove,
    ...useRolePages()
  }
}

export const useRoleList = (params?: RoleSearchParams) => {
  const roles = ref<Entity<Role>[]>([])
  findPageByMap({ page: 1, rows: 999, ...(params || {}) }).then(({ success, data }) => {
    roles.value = success ? data : []
  })
  return roles
}

/**
 * 角色页面跳转
 */
function useRolePages() {
  const router = useRouter()

  /**
   * 跳转角色创建页
   */
  const toRoleCreate = (payload: Pick<Role, 'type' | 'category'>) => {
    router.push({
      name: 'role-edit',
      params: { id: 'new' },
      query: {
        type: payload.type,
        category: payload.category
      }
    })
  }

  /**
   * 跳转角色编辑页
   */
  const toRoleEdit = (role: Entity<Role>) => {
    router.push({
      name: 'role-edit',
      params: { id: role.id },
      query: {
        type: role.type,
        category: role.category
      }
    })
  }

  /**
   * 跳转角色详情页
   */
  const toRoleDetails = (roleId: string) => {
    router.push({
      name: 'role-details',
      params: { id: roleId }
    })
  }

  return {
    toRoleCreate,
    toRoleEdit,
    toRoleDetails
  }
}
