import { jwtDecode } from 'jwt-decode'
import { pick } from 'lodash-es'
import { encode } from 'js-base64'
import type { MicroServicePlugin } from '@angelyeast/service'

export type PluginDevProxyOptions = {
  /**
   * 请求上下文需要包含的字段
   * @default ['id', 'code', 'name', 'employeeId', 'superAdmin', 'tenantId', 'tenantCode', 'tenantName']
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
      fields || [
        'id',
        'code',
        'name',
        'employeeId',
        'superAdmin',
        'tenantId',
        'tenantCode',
        'tenantName'
      ]
    )
  )
  return encode(_user)
}

// ==================== 插件状态存储 ====================
const PROXY_STATE = Symbol('proxyPluginState')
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
      const tokenKey = sessionStorage.getItem('tokenKey')
      if (tokenKey) {
        const user = JSON.parse(sessionStorage.getItem('user') || '{}')
        config.headers.set('tokenValue', getTokenValue(user, fields))
      } else {
        const middleToken = localStorage.getItem('Middle-Api-Token')
        const user = jwtDecode(middleToken!)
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
