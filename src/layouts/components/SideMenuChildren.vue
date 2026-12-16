<template>
  <template v-for="{ path, meta, children } in routes" :key="urlJoin(basePath, path)">
    <template v-if="!meta?.hidden && hasPermission(meta?.permission)">
      <ElSubMenu v-if="children?.length" :index="urlJoin(basePath, path)">
        <template #title>
          <span class="side-menu-icon" v-html="renderIcon(meta?.icon)"></span>
          <span class="side-menu-title">{{ meta?.title ? $t(meta.title) : path }}</span>
        </template>
        <SideMenuChildren :routes="children" :base-path="urlJoin(basePath, path)" />
      </ElSubMenu>
      <ElMenuItem v-else :index="urlJoin(basePath, path)">
        <span class="side-menu-icon" v-html="renderIcon(meta?.icon)"></span>
        <template #title>
          <span class="side-menu-title">{{ meta?.title ? $t(meta.title) : path }}</span>
        </template>
      </ElMenuItem>
    </template>
  </template>
</template>

<script setup lang="ts">
import { usePermission } from '@angelyeast/micro-frontend'
import { urlJoin } from '@angelyeast/repository'
import type { RouteRecordRaw } from 'vue-router'

defineOptions({ name: 'SideMenuChildren' })

const props = defineProps<{
  routes: RouteRecordRaw[]
  basePath: string
}>()

const routes = toRef(props, 'routes')
const basePath = toRef(props, 'basePath')
const { hasPermission } = usePermission()

/** 渲染图标。emoji 直显,其余作为 unocss class 处理 */
function renderIcon(icon?: string): string {
  if (!icon) return ''
  if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(icon)) return icon
  return `<i class="${icon}"></i>`
}
</script>

<style lang="scss" scoped>
.side-menu-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  width: 16px;
  height: 16px;
  line-height: 1;
  flex-shrink: 0;
  margin-right: 0;
}

.side-menu-title {
  font-size: 13px;
  white-space: nowrap;
}
</style>
