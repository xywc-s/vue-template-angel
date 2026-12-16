import type { VNode, SetupContext } from 'vue'

// ==================== 类型定义 ====================

/**
 * 缓存条目结构
 * 用于在 Map 中存储被缓存的组件 VNode 及其元信息
 */
interface CacheEntry {
  /** 被缓存的组件 VNode 实例 */
  vnode: VNode
  /** 缓存创建或最后更新的时间戳（可用于后续扩展基于时间的淘汰策略） */
  timestamp: number
  /** 缓存的唯一标识 key（由外部传入，可能是 fullPath、route name 或自定义字符串） */
  key: string
}

/**
 * RouteKeepAlive 暴露给外部的 API 接口
 * 父组件可通过 ref 获取，子组件可通过 inject (useRouteKeepAlive) 获取
 */
export interface RouteKeepAliveAPI {
  /** 精确移除某个 key 的缓存，并触发其 deactivated 钩子 */
  remove: (key: string) => void
  /** 按正则表达式批量移除匹配的缓存 */
  removeByPattern: (pattern: RegExp) => void
  /** 只保留指定的 keys，其余全部清除（常用于关闭其他标签页） */
  retainOnly: (keys: string[]) => void
  /** 清空所有缓存 */
  clearAll: () => void
  /** 获取当前所有已缓存的 keys 列表 */
  getCacheKeys: () => string[]
  /** 刷新某个 key（先移除缓存，若为当前页面则通过 trick 强制重新渲染） */
  refresh: (key: string) => void
}

// ==================== Provide / Inject Key ====================
/** 用于依赖注入的 Symbol key，避免命名冲突 */
export const RouteKeepAliveKey = Symbol('RouteKeepAliveAPI')

// ==================== 匹配工具函数 ====================

/** 支持的匹配模式：字符串（支持逗号分隔）、正则表达式、或它们的数组 */
type MatchPattern = string | RegExp | (string | RegExp)[]

/**
 * 判断给定的 key 是否匹配指定的 pattern
 * @param pattern 匹配规则
 * @param key 需要判断的缓存 key
 * @returns 是否匹配
 */
function matches(pattern: MatchPattern, key: string): boolean {
  // 1. 字符串匹配：支持逗号分隔的多个值，如 'ProductInfo,Dashboard'
  if (typeof pattern === 'string') {
    return pattern
      .split(',')
      .map((s) => s.trim())
      .includes(key)
  }
  // 2. 正则匹配
  if (pattern instanceof RegExp) {
    return pattern.test(key)
  }
  // 3. 数组匹配：递归判断，只要有一个匹配即返回 true
  if (Array.isArray(pattern)) {
    return pattern.some((p) => matches(p, key))
  }
  return false
}

// ==================== 组件实现 ====================
export const RouteKeepAlive = defineComponent({
  name: 'RouteKeepAlive',

  props: {
    /**
     * 当前路由/页面的缓存 key
     * 由外部（通常是 Layout 层）根据路由 meta 策略计算后传入
     */
    cacheKe: {
      type: String,
      required: true
    },
    /**
     * 最大缓存数量
     * 超出此数量时，将触发 LRU（最近最少使用）淘汰机制
     */
    max: {
      type: Number,
      default: 20
    },
    /**
     * 白名单：只有匹配的 cacheKey 才会被缓存
     * - 不传（undefined）= 默认全部缓存
     * - 支持：字符串（逗号分隔）、正则、数组
     */
    include: {
      type: [String, RegExp, Array] as any,
      default: undefined
    },
    /**
     * 黑名单：匹配的 cacheKey 不会被缓存
     * - 优先级高于 include
     * - 支持：字符串（逗号分隔）、正则、数组
     */
    exclude: {
      type: [String, RegExp, Array] as any,
      default: undefined
    }
  },

  setup(props, { slots }: SetupContext) {
    // ---- 内部状态 ----
    /** 核心缓存容器：key -> CacheEntry */
    const cache = new Map<string, CacheEntry>()
    /** 维护 LRU 顺序的 key 数组，越靠前的越老（越容易被淘汰） */
    const keys = ref<string[]>([])
    /** 当前正在渲染的 key */
    const currentKey = ref(props.cacheKey)
    /** 获取当前组件实例，用于手动暴露 API（兼容非 script setup 写法） */
    const instance = getCurrentInstance()!

    // ==================== 缓存判断逻辑 ====================
    /**
     * 判断给定的 key 是否应该被缓存
     * 规则：exclude 优先级最高 > include 白名单 > 默认全缓存
     */
    function shouldCache(key: string): boolean {
      if (!key) return false

      // 1. 命中黑名单，绝对不缓存
      if (props.exclude && matches(props.exclude, key)) {
        return false
      }

      // 2. 配置了白名单，必须命中白名单才缓存
      if (props.include) {
        return matches(props.include, key)
      }

      // 3. 都没配，默认全部缓存
      return true
    }

    // ==================== 缓存操作 API ====================

    /**
     * 从缓存中移除指定 key 的条目
     * 同时会手动触发该组件的 deactivated 钩子（模拟 Vue 原生 KeepAlive 行为）
     */
    function pruneCacheEntry(key: string) {
      const entry = cache.get(key)
      if (!entry) return

      const vnode = entry.vnode
      // 如果组件实例存在，手动触发 deactivated 钩子
      if (vnode.component) {
        // Vue 内部将 deactivated 钩子存储在组件实例的 `da` 属性中 (deactivated hooks)
        const deactHooks = (vnode.component as any).da
        if (deactHooks) {
          deactHooks.forEach((fn: () => void) => fn())
        }
      }

      // 从 Map 和 LRU 数组中移除
      cache.delete(key)
      keys.value = keys.value.filter((k) => k !== key)
    }

    /** 精确移除某个 key 的缓存 */
    function remove(key: string) {
      pruneCacheEntry(key)
    }

    /** 按正则表达式批量移除缓存 */
    function removeByPattern(pattern: RegExp) {
      for (const [k] of cache) {
        if (pattern.test(k)) {
          pruneCacheEntry(k)
        }
      }
    }

    /** 只保留指定的 keys，其余全部清除 */
    function retainOnly(retainKeys: string[]) {
      const retainSet = new Set(retainKeys)
      for (const [k] of cache) {
        if (!retainSet.has(k)) {
          pruneCacheEntry(k)
        }
      }
    }

    /** 清空所有缓存 */
    function clearAll() {
      for (const [k] of cache) {
        pruneCacheEntry(k)
      }
    }

    /** 获取当前所有已缓存的 keys */
    function getCacheKeys(): string[] {
      return [...cache.keys()]
    }

    /**
     * 刷新指定 key 的页面
     * 原理：先移除缓存，如果是当前正在显示的页面，则通过短暂清空 currentKey
     * 并在下一个微任务中恢复，来强制 Vue 重新创建组件实例。
     */
    function refresh(key: string) {
      remove(key)
      if (key === currentKey.value) {
        const tempKey = currentKey.value
        currentKey.value = '' // 强制卸载当前组件
        Promise.resolve().then(() => {
          currentKey.value = tempKey // 下一个 tick 恢复，触发重新渲染和 mounted
        })
      }
    }

    // ==================== LRU 淘汰逻辑 ====================
    /**
     * 检查并执行 LRU 淘汰
     * 当缓存数量超过 props.max 时，淘汰 keys 数组中最老（索引为 0）的缓存
     */
    function pruneLRU() {
      while (keys.value.length > props.max) {
        const oldest = keys.value[0]
        if (oldest) {
          pruneCacheEntry(oldest)
        }
      }
    }

    // ==================== 组装并暴露 API ====================
    const api: RouteKeepAliveAPI = {
      remove,
      removeByPattern,
      retainOnly,
      clearAll,
      getCacheKeys,
      refresh
    }

    // 1. 通过 provide 注入，让深层子组件可以通过 useRouteKeepAlive() 访问
    provide(RouteKeepAliveKey, api)

    // 2. 通过 instance 暴露给父组件（通过 ref 获取）
    // 注意：在非 <script setup> 的 defineComponent 中，直接操作 instance 属性来暴露
    ;(instance as any).exposed = api
    ;(instance as any).exposeProxy = api

    // ==================== Watchers ====================

    /**
     * 监听外部传入的 cacheKey 变化（即路由切换或页面切换）
     * 负责处理旧组件的 deactivated 和新组件的 activated
     */
    watch(
      () => props.cacheKey,
      (newKey, oldKey) => {
        // 1. 旧组件离开：触发 deactivated
        if (oldKey && cache.has(oldKey)) {
          const oldEntry = cache.get(oldKey)!
          if (oldEntry.vnode.component) {
            const deactHooks = (oldEntry.vnode.component as any).da
            if (deactHooks) {
              deactHooks.forEach((fn: () => void) => fn())
            }
          }
        }

        // 更新当前渲染的 key
        currentKey.value = newKey

        // 2. 新组件进入：如果是从缓存恢复的，触发 activated
        if (cache.has(newKey)) {
          const entry = cache.get(newKey)!
          if (entry.vnode.component) {
            // Vue 内部将 activated 钩子存储在组件实例的 `a` 属性中 (activated hooks)
            const actHooks = (entry.vnode.component as any).a
            if (actHooks) {
              actHooks.forEach((fn: () => void) => fn())
            }
          }
          // 更新 LRU 顺序：将刚访问的 key 移到数组末尾（最新）
          keys.value = keys.value.filter((k) => k !== newKey)
          keys.value.push(newKey)
        }
      }
    )

    /**
     * 监听 include / exclude 规则的变化
     * 当规则改变时，自动清理掉那些不再符合缓存条件的旧缓存
     */
    watch([() => props.include, () => props.exclude], () => {
      for (const [k] of cache) {
        if (!shouldCache(k)) {
          pruneCacheEntry(k)
        }
      }
    })

    // ==================== 生命周期 ====================
    /** 组件卸载时，清空所有缓存，防止内存泄漏 */
    onUnmounted(() => {
      clearAll()
    })

    // ==================== 渲染函数 ====================
    return () => {
      // 获取默认插槽的内容（通常是 <component :is="Component" />）
      const slot = slots.default?.()
      if (!slot || slot.length === 0) return null

      // 我们只缓存第一个子 VNode
      const rawVNode = slot[0]
      if (!rawVNode) return null

      const key = currentKey.value

      // 【情况 1】不满足缓存条件：直接返回 VNode，不纳入缓存管理
      if (!shouldCache(key)) {
        return rawVNode
      }

      // 【情况 2】命中缓存：直接返回缓存中的 VNode，复用组件实例
      const cached = cache.get(key)
      if (cached) {
        // 更新 LRU 顺序：移到末尾
        keys.value = keys.value.filter((k) => k !== key)
        keys.value.push(key)
        return cached.vnode
      }

      // 【情况 3】未命中缓存：新建缓存
      // 关键操作：给 VNode 打上 COMPONENT_SHOULD_KEEP_ALIVE 标记 (shapeFlag 256)
      // 这会告诉 Vue 的渲染器，在组件卸载时不要真正销毁它，而是将其移入隐藏容器
      rawVNode.shapeFlag |= 256 /* ShapeFlags.COMPONENT_SHOULD_KEEP_ALIVE */

      // 存入缓存 Map
      cache.set(key, {
        vnode: rawVNode,
        timestamp: Date.now(),
        key
      })
      // 加入 LRU 队列末尾
      keys.value.push(key)

      // 检查是否超出最大容量，执行淘汰
      pruneLRU()

      return rawVNode
    }
  }
})

// ==================== Composable 工具函数 ====================
/**
 * 供子组件使用的 Composable，用于获取 RouteKeepAlive 的控制 API
 * @example
 * const keepAlive = useRouteKeepAlive()
 * keepAlive?.remove('some-key')
 */
export function useRouteKeepAlive(): RouteKeepAliveAPI | null {
  return inject(RouteKeepAliveKey, null)
}
