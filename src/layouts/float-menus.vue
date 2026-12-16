<template>
  <el-container>
    <MenuBar v-if="showMenus"></MenuBar>
    <el-header class="!pa-0 !h-auto">
      <TagView />
    </el-header>
    <el-main ref="mainEl" :class="['main-box', 'bg-gray-100 !pa-12px']">
      <ElScrollbar
        :max-height="styles.maxScrollHeight"
        :wrap-class="['bg-white pa-16px border-box']"
      >
        <router-view v-slot="{ Component, route }">
          <KeepAlive :include="tagsViewStore.cachedKeys">
            <component :is="getKeepAliveComponent(Component, route)" :key="route.fullPath" />
          </KeepAlive>
        </router-view>
      </ElScrollbar>
    </el-main>
  </el-container>
</template>

<script setup lang="ts">
import { useElementBounding, useResizeObserver } from '@vueuse/core'
import { useAppInstance } from '@angelyeast/micro-frontend'
import { useRoute } from 'vue-router'
import MenuBar from '@/layouts/components/Menu.vue'
import TagView from '@/layouts/components/TagView.vue'
import { getKeepAliveComponent } from '@/layouts'
import { useTagViews } from '@/stores/tagView'

defineOptions({ name: 'FloatMenus' })
const { isChildApp } = useAppInstance()
const mainEl = ref()
const tagsViewStore = useTagViews()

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

<style scoped>
.main-box {
  height: v-bind('styles.mainBoxHeight');
  background-color: #f5f5f5;
}
</style>
