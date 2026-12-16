<template>
  <aside
    class="side-menu-sidebar"
    :class="{ 'is-collapsed': collapsed }"
    :style="{ width: `${SIDEBAR_WIDTH}px` }"
  >
    <!-- UnoCSS safelist：让扫描器捕获页面上用到的图标 class 名（unocss 不会扫动态拼接的 class） -->
    <i
      aria-hidden="true"
      class="uno-safelist hidden absolute -left-9999px w-0 h-0 overflow-hidden"
    >
      <i class="uno-ep-user" /><i class="uno-ep-food" /><i class="uno-ep-setting" />
      <i class="uno-ep-office-building" /><i class="uno-ep-connection" />
      <i class="uno-ep-document" /><i class="uno-ep-warning-filled" />
      <i class="uno-ep-tickets" /><i class="uno-ep-shopping-cart" />
      <i class="uno-ep-goods" /><i class="uno-ep-data-analysis" />
      <i class="uno-ep-document-checked" /><i class="uno-ep-files" />
      <i class="uno-ep-folder-opened" /><i class="uno-ep-trend-charts" />
      <i class="uno-ep-menu" />
    </i>

    <!-- 顶部 logo 区域 -->
    <div class="side-menu-logo">
      <div class="logo-mark">
        <div class="logo-dot"></div>
      </div>
      <Transition name="side-menu-text">
        <span v-if="!collapsed" class="logo-text">供应商质量管理系统</span>
      </Transition>
    </div>

    <!-- 折叠按钮（顶部右侧） -->
    <button class="side-menu-collapse-btn top" @click="toggle" :aria-label="collapsed ? '展开菜单' : '折叠菜单'">
      <span class="collapse-glyph">{{ collapsed ? '›' : '‹' }}</span>
    </button>

    <!-- 中间菜单区域 -->
    <div class="side-menu-scroll">
      <ElScrollbar>
        <ElMenu
          :default-active="defaultActive"
          :collapse="collapsed"
          :collapse-transition="false"
          class="side-menu-root"
          router
        >
          <template v-for="{ path, meta, children } in menus" :key="path">
            <template v-if="children?.length">
              <ElSubMenu :index="path">
                <template #title>
                  <span class="side-menu-icon" v-html="renderIcon(meta?.icon)"></span>
                  <span class="side-menu-title">{{ meta?.title ? $t(meta.title) : path }}</span>
                </template>
                <SideMenuChildren :routes="children" :base-path="path" />
              </ElSubMenu>
            </template>
            <ElMenuItem v-else :index="path">
              <span class="side-menu-icon" v-html="renderIcon(meta?.icon)"></span>
              <template #title>
                <span class="side-menu-title">{{ meta?.title ? $t(meta.title) : path }}</span>
              </template>
            </ElMenuItem>
          </template>
        </ElMenu>
      </ElScrollbar>
    </div>

    <!-- 底部折叠控制 -->
    <div class="side-menu-foot">
      <button class="side-menu-collapse-btn bottom" @click="toggle">
        <span class="collapse-glyph">{{ collapsed ? '›' : '‹' }}</span>
        <Transition name="side-menu-text">
          <span v-if="!collapsed" class="foot-label">收起菜单</span>
        </Transition>
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { type RouteRecordRaw, useRoute } from 'vue-router'
import { routes } from 'vue-router/auto-routes'
import { sortBy } from 'lodash-es'
import { usePermission } from '@angelyeast/micro-frontend'
import SideMenuChildren from './SideMenuChildren.vue'

defineOptions({ name: 'SideMenuSidebar' })

const props = withDefaults(
  defineProps<{
    modelValue?: boolean
    width?: number
    collapsedWidth?: number
  }>(),
  { modelValue: false, width: 220, collapsedWidth: 64 }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const collapsed = computed({
  get: () => props.modelValue,
  set: (v: boolean) => emit('update:modelValue', v)
})

const SIDEBAR_WIDTH = computed(() => (collapsed.value ? props.collapsedWidth : props.width))

function toggle() {
  collapsed.value = !collapsed.value
}

const route = useRoute()
const { hasPermission } = usePermission()
const defaultActive = computed(() => route.path)

const menus = computed(() => sortBy(filterRoutes(routes), sortBySeq))

function filterRoutes(routes: RouteRecordRaw[]) {
  return routes
    .filter((o) => {
      if (!o.children?.length) return !o.meta?.hidden && hasPermission(o.meta?.permission)
      o.children = filterRoutes(o.children)
      return o.children?.length
    })
    .map((o) => ({ ...o }))
}

function sortBySeq(r: RouteRecordRaw) {
  return r.meta?.order
}

/**
 * 渲染图标。
 * - emoji 直接显示
 * - uno-ep-xxx 等 unocss 类名,以 <i class="..."></i> 输出
 * - 未配置图标时回落通用图标
 */
function renderIcon(icon?: string): string {
  if (!icon) return '<i class="uno-ep-menu"></i>'
  if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(icon)) return icon
  return `<i class="${icon}"></i>`
}
</script>

<style lang="scss" scoped>
.side-menu-sidebar {
  display: flex;
  flex-direction: column;
  position: relative;
  height: 100%;
  background: #fff;
  border-right: 1px solid var(--el-border-color-lighter);
  flex-shrink: 0;
  transition: width 0.22s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

.side-menu-logo {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  height: 56px;
  padding: 0 18px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  flex-shrink: 0;

  .logo-mark {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    background: linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%);
    display: grid;
    place-items: center;
    box-shadow: 0 4px 10px -2px rgb(59 130 246 / 35%);
    flex-shrink: 0;
  }

  .logo-dot {
    width: 10px;
    height: 10px;
    background: #fff;
    border-radius: 2px;
  }

  .logo-text {
    font-family: 'Noto Serif SC', serif;
    font-weight: 700;
    font-size: 16px;
    color: var(--el-text-color-primary);
    letter-spacing: 0.5px;
    white-space: nowrap;
  }
}

.side-menu-collapse-btn {
  cursor: pointer;
  border: none;
  background: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--el-text-color-regular);
  transition: background-color 0.18s, color 0.18s;
  padding: 0;

  &.top {
    position: absolute;
    top: 14px;
    right: 12px;
    width: 28px;
    height: 28px;
    border-radius: 6px;
    font-size: 18px;
  }

  &.bottom {
    width: 100%;
    height: 44px;
    font-size: 14px;
    gap: 8px;
  }

  &:hover {
    background-color: var(--el-fill-color-light);
    color: var(--el-color-primary);
  }
}

.side-menu-scroll {
  flex: 1;
  min-height: 0;
  width: 100%;
}

.side-menu-root {
  --el-menu-border-radius: 8px;
  --el-menu-bg-color: transparent;
  --el-menu-text-color: var(--el-text-color-regular);
  --el-menu-hover-bg-color: var(--el-fill-color-light);
  --el-menu-active-color: var(--el-color-primary);
  border-right: none !important;
  padding: 8px 10px;
  width: 100%;
}

.side-menu-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  width: 18px;
  height: 18px;
  line-height: 1;
  flex-shrink: 0;
}

.side-menu-title {
  font-size: 14px;
  white-space: nowrap;
}

.side-menu-foot {
  border-top: 1px solid var(--el-border-color-lighter);
  flex-shrink: 0;
}

/* Element Plus 折叠态细节修正 */
.side-menu-sidebar.is-collapsed {
  .side-menu-root {
    padding: 8px 6px;
  }

  .side-menu-collapse-btn.top {
    right: 50%;
    transform: translateX(50%);
  }
}

/* 文字淡入淡出 */
.side-menu-text-enter-active,
.side-menu-text-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.side-menu-text-enter-from,
.side-menu-text-leave-to {
  opacity: 0;
  transform: translateX(-4px);
}
</style>
