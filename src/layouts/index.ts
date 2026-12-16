import type { RouteLocationNormalized } from 'vue-router'

/** 包装组件，赋予唯一名称 */
export const getKeepAliveComponent = (Component, route: RouteLocationNormalized) => {
  if (!Component) return null

  // 判断是否需要独立缓存 (根据你的业务规则配置)
  const noCache = route.meta.noCache

  if (!noCache) {
    // 覆写组件 name 为路由路径， 从而在 KeepAlive 中拥有完全独立的缓存实例，互不干扰！
    return {
      ...Component,
      name: route.path
    }
  }

  return Component
}
