import type { CustomeRouteMeta } from '@angelyeast/types'
import 'vue-router'
export {}

declare module 'vue-router' {
  interface RouteMeta extends CustomeRouteMeta {
    /** 是否不缓存，默认 false */
    noCache?: boolean
    /** 是否固定在标签页，默认 false */
    affix?: boolean
  }
}
