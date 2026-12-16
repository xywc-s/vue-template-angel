import { findIndex } from 'lodash-es'
import { defineStore } from 'pinia'
import type { RouteLocationNormalizedLoaded } from 'vue-router'

export type TagView = Pick<RouteLocationNormalizedLoaded, 'path' | 'meta' | 'query'>

export const useTagViews = defineStore('tagsView', () => {
  const visitedViews = ref<TagView[]>([]) // 用户访问过的页面（用于标签栏导航上显示）
  const cachedViews = ref<TagView[]>([]) // 实际keepAlive的路由
  const cachedKeys = computed(() => cachedViews.value.map((v) => v.path))

  const addVisitedView = <T extends TagView>(view: T) => {
    if (view.meta.whiteList) return
    if (visitedViews.value.some((v) => v.path === view.path)) return
    visitedViews.value.push(view)
  }
  const addCachedView = <T extends TagView>(view: T) => {
    if (view.meta.noCache) return
    if (findIndex(cachedViews.value, { path: view.path }) < 0) {
      cachedViews.value.push(view)
    }
  }
  const addView = <T extends TagView>(view: T) => {
    addVisitedView(view)
    addCachedView(view)
  }

  const delVisitedView = (path: string) => {
    return new Promise((resolve) => {
      const index = findIndex(visitedViews.value, { path })
      index > -1 && visitedViews.value.splice(index, 1)
      resolve([...visitedViews.value])
    })
  }
  const delCachedView = (path: string) => {
    return new Promise((resolve) => {
      const index = findIndex(cachedViews.value, { path })
      index > -1 && cachedViews.value.splice(index, 1)
      resolve([...cachedViews.value])
    })
  }
  const delView = (path: string) => {
    return new Promise((resolve) => {
      delVisitedView(path)
      delCachedView(path)
      resolve({
        visitedViews: [...visitedViews.value],
        cachedViews: [...cachedViews.value]
      })
    })
  }

  const delOthersVisitedViews = (path: string) => {
    return new Promise((resolve) => {
      visitedViews.value = visitedViews.value.filter((v) => {
        return v.path === path || !!v?.meta?.affix
      })
      resolve([...visitedViews.value])
    })
  }
  const delOthersCachedViews = (path: string) => {
    return new Promise((resolve) => {
      cachedViews.value = cachedViews.value.filter((v) => {
        return v.path === path || !!v?.meta?.affix
      })
      resolve([...cachedViews.value])
    })
  }
  const delOthersViews = (path: string) => {
    return new Promise((resolve) => {
      delOthersVisitedViews(path)
      delOthersCachedViews(path)
      resolve({
        visitedViews: [...visitedViews.value],
        cachedViews: [...cachedViews.value]
      })
    })
  }

  const delAllVisitedViews = () => {
    return new Promise((resolve) => {
      visitedViews.value = []
      resolve([...visitedViews.value])
    })
  }
  const delAllCachedViews = () => {
    return new Promise((resolve) => {
      cachedViews.value = []
      resolve([...cachedViews.value])
    })
  }
  const delAllViews = () => {
    return new Promise((resolve) => {
      delAllVisitedViews()
      delAllCachedViews()
      resolve({
        visitedViews: [...visitedViews.value],
        cachedViews: [...cachedViews.value]
      })
    })
  }

  /* 更新标签页title */
  const updateTagTitle = (path: string, title: string) => {
    const view = visitedViews.value.find((o) => o.path === path)
    if (!view) return
    view.meta.title = title
  }

  return {
    visitedViews,
    cachedViews,
    cachedKeys,
    addVisitedView,
    addCachedView,
    addView,
    delVisitedView,
    delCachedView,
    delView,
    delOthersVisitedViews,
    delOthersCachedViews,
    delOthersViews,
    delAllVisitedViews,
    delAllCachedViews,
    delAllViews,
    updateTagTitle
  }
})
