import { jwtDecode } from 'jwt-decode'
import { pick } from 'lodash-es'
import { encode } from 'js-base64'
import type { MicroServicePlugin } from '@angelyeast/service'

/** 单 token 模式下 useToken 写入访问令牌的 localStorage 键名 */
const MIDDLE_TOKEN_KEY = 'Middle-Api-Token'

export type PluginDevProxyOptions = {
  /**
   * 请求上下文需要包含的字段
   * @default ['id', 'code', 'name', 'employeeId', 'superAdmin']
   */
  fields?: string[]
}

export type DevProxyPluginState = {
  interceptorId: number
}

export function getTokenValue(user, fields?: string[]) {
  const _user = JSON.stringify(
    pick(
      user,
      fields || ['id', 'code', 'name', 'employeeId', 'superAdmin']
    )
  )
  return encode(_user)
}

// ==================== 插件状态存储 ====================
const PROXY_STATE = Symbol('proxyPluginState')

/**
 * 本地服务开发代理插件 (仅开发环境生效)
 *
 * 在 .env.development.local 中配置 VITE_API_LOCAL(本地服务地址)、VITE_PROXY_PATH(代理路径) 后,
 * 将安装了本插件的微服务实例的请求改写为经由本地 dev server 的代理路径转发到本地服务,
 * 并从当前登录令牌中解出用户上下文, 以 tokenValue 头下发给本地服务用于识别调用者.
 *
 * 使用方式: 对需要指向本地服务的实例安装插件
 * ```ts
 * const Gpm = new MicroService('gpm').use(DevProxyPlugin)
 * ```
 */
export const DevProxyPlugin: MicroServicePlugin<PluginDevProxyOptions> = {
  install(service, options) {
    const {
      VITE_API_LOCAL: LOCAL_SERVER,
      VITE_PROXY_PATH: PROXY_PATH,
      VITE_DEV_PORT: PORT
    } = import.meta.env
    if (!LOCAL_SERVER || !PROXY_PATH || !PORT) return
    const instance = service.getInstance()
    instance.defaults.baseURL = `http://localhost:${PORT}${PROXY_PATH}`
    const interceptorId = instance.interceptors.request.use((config) => {
      const { fields } = options || {}
      const middleToken = localStorage.getItem(MIDDLE_TOKEN_KEY)
      if (middleToken) {
        const user = jwtDecode(middleToken)
        config.headers.set('tokenValue', getTokenValue(user, fields))
      }
      return config
    })

    service[PROXY_STATE] = {
      interceptorId
    } satisfies DevProxyPluginState
  },
  uninstall(service) {
    const state = service[PROXY_STATE] as DevProxyPluginState | undefined
    if (!state) return

    const axiosInstance = service.getInstance()

    // 移除拦截器
    axiosInstance.interceptors.request.eject(state.interceptorId)

    delete service[PROXY_STATE]
  }
}
