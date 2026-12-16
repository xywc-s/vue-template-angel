import { MiddleApp } from '@angelyeast/model'
import API_SERVICE from '@/api'
import type { App } from 'vue'

declare global {
  interface Window {
    app: App | MiddleApp
    API: typeof API_SERVICE
  }

  const API: typeof API_SERVICE

  interface CommonEntityAttrs {
    id: string
    /** 创建人 */
    insertUser: string
    /** 创建时间 */
    insertDate: string
    /** 更新人 */
    updateUser: string
    /** 更新时间 */
    updateDate: string
    /** 版本号 */
    version: number
    /** 是否删除 */
    deleted: string
  }

  type Entity<T> = T & CommonEntityAttrs
}
