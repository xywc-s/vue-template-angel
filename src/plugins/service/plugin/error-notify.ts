import { ElMessage, type MessageOptions } from 'element-plus'
import type { MicroServicePlugin } from '@angelyeast/service'
import type { DataResponse } from '@angelyeast/types'

export type ErrorNotifyPluginState = {
  interceptorId: number
}

// ==================== 插件状态存储 ====================
const ERROR_NOTIFY_STATE = Symbol('errorNotifyPluginState')

// ==================== 插件实现 ====================
export const ErrorNotifyPlugin: MicroServicePlugin<MessageOptions> = {
  install(service, options) {
    const instance = service.getInstance()
    const interceptorId = instance.interceptors.response.use((res) => {
      const requestError = res.status !== 200
      const { success, message } = res.data as DataResponse
      const responseError = !success
      if (requestError || responseError) {
        const params = options || {}
        ElMessage({
          message: message || '请求失败',
          type: 'error',
          ...params
        })
      }

      return res
    })

    service[ERROR_NOTIFY_STATE] = {
      interceptorId
    } satisfies ErrorNotifyPluginState
  },
  uninstall(service) {
    const state = service[ERROR_NOTIFY_STATE] as ErrorNotifyPluginState | undefined
    if (!state) return

    const axiosInstance = service.getInstance()

    // 移除拦截器
    axiosInstance.interceptors.response.eject(state.interceptorId)

    delete service[ERROR_NOTIFY_STATE]
  }
}
