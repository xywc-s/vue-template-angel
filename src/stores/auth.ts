import { useToken, useUser, usePermission } from '@angelyeast/micro-frontend'
import { jwtDecode } from 'jwt-decode'
import type { User } from '@angelyeast/model'

export const useAuthStore = defineStore('auth', () => {
  const loginState = ref<number>(0)

  async function handleInitState(key: string = import.meta.env.VITE_APP_TOKEN_KEY) {
    if (loginState.value) return
    const token = sessionStorage.getItem(key)!
    const user = jwtDecode<User & { tokenKey: string }>(token)
    useUser().setUser(user)
    const { tokenKey } = user
    sessionStorage.setItem('tokenKey', tokenKey)
    const { permissionCodes } = await API.Permission.getCurrentPermissionList()
    usePermission().setPermissionList(permissionCodes)
    loginState.value = 1
  }

  /**
   * 已登录状态下的一致性检查
   * @returns false，说明当前middleUser与user不一致，需要刷新token
   */
  function checkConsistency() {
    const token = useToken().getAccessToken()!
    const middleUser = jwtDecode<User>(token)
    const { user } = useUser()
    if (!user.value) return false
    return middleUser.code === user.value.code
  }

  return {
    loginState,
    handleInitState,
    checkConsistency
  }
})
