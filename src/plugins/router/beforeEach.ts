import { useDev, usePermission, useToken } from '@angelyeast/micro-frontend'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import type { NavigationGuardWithThis } from 'vue-router'

const beforeEach: NavigationGuardWithThis<unknown> = async (to, from, next) => {
  if (to.meta.whiteList) return next()

  const { checkLoginState, checkTokenValid, getAccessToken } = useToken()
  const { handleInitState, checkConsistency } = useAuthStore()
  // 中台token不存在或者失效
  const isLogin = await checkLoginState()
  if (!isLogin) {
    sessionStorage.clear()
    const { hasDevToken, devLogin } = useDev({
      code: import.meta.env.VITE_USER_CODE,
      token: import.meta.env.VITE_USER_TOKEN
    })
    if (!hasDevToken()) {
      // 没有配置开发token, 记录访问路由, 并跳转鉴权地址
      useAppStore().rewrite = to.fullPath
      return next('/')
    }
    // 使用开发配置登录
    await devLogin()
  }

  // 判断当前子应用是否需要刷新token
  // 1. 没有token
  // 2. token不一致
  // 3. token有效期不到24小时
  if (
    !getAccessToken(import.meta.env.VITE_APP_TOKEN_KEY) ||
    !checkConsistency() ||
    !checkTokenValid({ diff: 24 * 60 * 60, key: import.meta.env.VITE_APP_TOKEN_KEY })
  ) {
    sessionStorage.clear()
    const token = await API.User.tokenRefresh()
    if (!token) return next('denied')
  }

  await handleInitState()

  // **** 检查是否有权限访问当前路由 ****
  const { hasPermission } = usePermission()
  // 有超管权限，直接放行
  if (hasPermission('SUPER')) return next()
  // 权限路由按条件访问
  if (!hasPermission(to?.meta?.permission)) return next('denied')
  return next()
}
export default beforeEach
