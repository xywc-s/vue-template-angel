import type { InjectionKey, Component } from 'vue'
import type { RouteLocationNormalizedLoaded } from 'vue-router'

interface RouterViewContext {
  Component: Ref<Component>
  route: Ref<RouteLocationNormalizedLoaded>
}

export const RouterViewContextKey: InjectionKey<RouterViewContext> = Symbol('RouterViewContext')

export function useRouterViewContext() {
  return inject(RouterViewContextKey)
}
