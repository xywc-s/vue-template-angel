<template>
  <div class="side-menus-layout">
    <SideMenuSidebar v-if="showMenus" v-model="collapsed" :width="220" :collapsed-width="64" />
    <div class="side-menus-main">
      <div class="side-menus-header">
        <TagView />
      </div>
      <main ref="mainEl" class="side-menus-body">
        <ElScrollbar
          :max-height="styles.maxScrollHeight"
          :wrap-class="['bg-white', 'pa-16px', 'border-box']"
        >
          <router-view v-slot="{ Component, route }">
            <KeepAlive :include="tagsViewStore.cachedKeys">
              <component
                :is="getKeepAliveComponent(Component, route)"
                :key="route.fullPath"
              />
            </KeepAlive>
          </router-view>
        </ElScrollbar>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useElementBounding, useResizeObserver } from '@vueuse/core'
import { useAppInstance } from '@angelyeast/micro-frontend'
import { useRoute } from 'vue-router'
import SideMenuSidebar from '@/layouts/components/SideMenuSidebar.vue'
import TagView from '@/layouts/components/TagView.vue'
import { getKeepAliveComponent } from '@/layouts'
import { useTagViews } from '@/stores/tagView'

defineOptions({ name: 'SideMenus' })

const { isChildApp } = useAppInstance()
const mainEl = ref()
const tagsViewStore = useTagViews()
const collapsed = ref(false)

const { header } = useRoute().query
const showMenus = computed(() => {
  if (isChildApp.value) return false
  return header === '0' ? false : true
})

const styles = reactive({
  mainBoxHeight: '0',
  maxScrollHeight: 0
})

const { top } = useElementBounding(mainEl, { windowScroll: false })

function resetMainBoxHeight() {
  styles.mainBoxHeight = document.documentElement.clientHeight - top.value + 'px'
  styles.maxScrollHeight = document.documentElement.clientHeight - top.value - 32 - 24
}

onMounted(() => {
  resetMainBoxHeight()
  useResizeObserver(mainEl, () => resetMainBoxHeight())
})
</script>

<style lang="scss" scoped>
.side-menus-layout {
  display: flex;
  width: 100%;
  height: 100vh;
  background-color: #f5f7fb;
  overflow: hidden;
}

.side-menus-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.side-menus-header {
  flex-shrink: 0;
}

.side-menus-body {
  flex: 1;
  min-height: 0;
  padding: 12px;
  background-color: #f5f5f5;
  height: v-bind('styles.mainBoxHeight');
  overflow: hidden;
  box-sizing: border-box;
}
</style>
