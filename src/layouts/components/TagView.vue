<template>
  <div id="tags-view-container" ref="tagsViewRef" class="w-full" style="--active-bg-color: #f3f4f6">
    <el-tabs v-model="activeTabPath" closable type="card" @tab-remove="handleClose">
      <el-tab-pane
        v-for="tag in tagViewsStore.visitedViews"
        :ref="setItemRef"
        :key="tag.path"
        :name="tag.path"
        :disabled="isAffix(tag)"
      >
        <template #label>
          <router-link
            :to="{ path: tag.path, query: tag.query || {} }"
            @dblclick="refreshSelectedTag(tag)"
            @click.middle="!isAffix(tag) && closeSelectedTag(tag)"
          >
            <div
              class="flex items-center select-none"
              @contextmenu.prevent="openMenu(tag, $event)"
              @mouseenter="activeTagChange(tag, true)"
              @mouseleave="activeTagChange(tag, false)"
            >
              <div
                v-if="loadingPathList.includes(tag.path)"
                class="el-icon--left is-loading mr-1 uno-ep-loading"
              ></div>
              <div
                v-if="tag.path === '/home'"
                class="uno-ep-home-filled mr-2px text-1.2em -top-1px relative"
              ></div>
              <div>{{ tag.meta?.title || '未命名' }}</div>
            </div>
          </router-link>
        </template>
      </el-tab-pane>
    </el-tabs>

    <!-- Element Plus Popover 右键菜单 -->
    <el-popover
      :visible="visible"
      placement="bottom-start"
      :width="120"
      virtual-triggering
      :virtual-ref="virtualRef"
      popper-class="!p-0 shadow-xl rounded-md border border-gray-100 bg-white overflow-hidden"
    >
      <template #default>
        <div class="flex flex-col text-sm text-gray-600 select-none">
          <div
            v-for="item in menuItems"
            v-show="item.show !== false"
            :key="item.label"
            class="flex items-center px-3 py-2 cursor-pointer transition-colors duration-200"
            :class="item.hoverClass || 'hover:bg-blue-50 hover:text-blue-500'"
            @click="handleMenuClick(item)"
          >
            <span :class="['mr-2', item.icon]"></span>
            <span>{{ item.label }}</span>
          </div>
        </div>
      </template>
    </el-popover>
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter, RouteLocationNormalizedLoaded } from 'vue-router'
import { pick } from 'lodash-es'
import { useTagViews, type TagView } from '@/stores/tagView'
import type { TabPaneName } from 'element-plus'

const inst = getCurrentInstance()
const route = useRoute()
const router = useRouter()
const tagViewsStore = useTagViews()

const tagsViewRef = ref<HTMLElement>()
const tagRefs = ref<any[]>([])
defineExpose({ tagRefs: tagRefs.value })

const visible = ref<boolean>(false)
const selectedTag = ref<TagView | null>(null)
const currentTag = ref<TagView | null>(null)
const affixTags = ref<TagView[]>([])
const loadingPathList = ref<string[]>([])

// 虚拟引用对象，用于 el-popover 的 virtual-triggering 定位
const virtualRef = ref<any>(null)
const activeTabPath = ref(route.path)

const whiteListRoutes = computed(() =>
  router
    .getRoutes()
    .filter((route) => route.meta?.whiteList)
    .map((route) => route.name)
)

watch(
  () => route.path,
  (val) => {
    activeTabPath.value = val
    addTags()
  }
)

const setItemRef = (el) => {
  if (el && !tagRefs.value.includes(el)) {
    tagRefs.value.push(el)
  }
}

const addTags = (currentRoute: RouteLocationNormalizedLoaded = route) => {
  const { name } = currentRoute
  if (name && !whiteListRoutes.value.includes(name)) {
    tagViewsStore.addView(currentRoute)
  }
}

/* ================= 核心修改：刷新当前页面 ================= */
const refreshSelectedTag = async (view: TagView) => {
  await tagViewsStore.delCachedView(view.path)

  nextTick(() => {
    router.replace({
      name: 'redirect',
      params: { path: view.path },
      query: { ...view.query }
    })
  })

  tagLoading(view.path)
  visible.value = false // 操作后关闭菜单
}

/* ================= 安全导航辅助函数 ================= */
const safeNavigateTo = (view: any) => {
  if (view.name) {
    router.push({
      name: view.name,
      params: view.params || {},
      query: view.query || {}
    })
  } else {
    router.push({
      path: view.path,
      query: view.query || {}
    })
  }
}

/* ================= 标签页关闭逻辑 ================= */
const handleClose = (path: TabPaneName) => {
  const tag = tagViewsStore.visitedViews.find((tag) => tag.path === path)
  if (tag) closeSelectedTag(tag)
}

const closeSelectedTag = async (view: TagView) => {
  await tagViewsStore.delView(view.path)
  if (isActive(view.path)) {
    toLastView()
  }
  visible.value = false
}

const closeOthersTags = async () => {
  safeNavigateTo(selectedTag.value)
  await tagViewsStore.delOthersViews(selectedTag.value!.path)
  visible.value = false
}

const closeAllTags = async () => {
  await tagViewsStore.delAllViews()
  if (!affixTags.value.some((tag) => tag.path === selectedTag.value?.path)) {
    toLastView()
  }
  visible.value = false
}

const toLastView = () => {
  const visitedList = tagViewsStore.visitedViews
  if (visitedList && visitedList.length) {
    const lastView = visitedList[visitedList.length - 1]
    safeNavigateTo(lastView)
  } else {
    initTags()
  }
}

/* ================= 右键菜单逻辑 ================= */
const openMenu = (tag: TagView, e: MouseEvent) => {
  selectedTag.value = tag

  const menuMinWidth = 120
  const el = inst?.proxy?.$el || unref(tagsViewRef)
  const offsetLeft = el?.getBoundingClientRect()?.left || 0
  const offsetWidth = el?.offsetWidth || 0
  const maxLeft = offsetWidth + offsetLeft - menuMinWidth

  let leftW = e.clientX + 5
  if (leftW > maxLeft) {
    leftW = maxLeft
  }

  // 构造虚拟 DOM 矩形，交给 Element Plus Popper 引擎自动处理边界翻转
  virtualRef.value = {
    getBoundingClientRect: () => ({
      top: e.clientY,
      bottom: e.clientY,
      left: leftW,
      right: leftW,
      width: 0,
      height: 0
    })
  }

  visible.value = true
}

const activeTagChange = (tag: TagView, isEnter: boolean) => {
  currentTag.value = isEnter ? tag : null
}

const tagLoading = (path: string) => {
  loadingPathList.value.push(path)
  setTimeout(() => {
    loadingPathList.value = loadingPathList.value.filter((o) => path !== o)
  }, 500)
}

// 监听全局点击，关闭右键菜单
const handleClickOutside = (e: MouseEvent) => {
  const popover = document.querySelector('.el-popover')
  // 如果点击的不是 popover 内部，则关闭菜单
  if (popover && !popover.contains(e.target as Node)) {
    visible.value = false
  }
}

watch(visible, (value) => {
  if (value) {
    // 使用 setTimeout 确保在当前点击事件冒泡完成后才绑定监听，防止立即触发关闭
    setTimeout(() => {
      document.addEventListener('click', handleClickOutside)
    }, 0)
  } else {
    document.removeEventListener('click', handleClickOutside)
  }
})

type MenuItem = (typeof menuItems.value)[0]
const menuItems = computed(() => [
  {
    label: '刷新',
    icon: 'uno-ep-refresh text-blue-500',
    hoverClass: 'hover:bg-blue-50 hover:text-blue-500',
    action: () => refreshSelectedTag(selectedTag.value!)
  },
  {
    label: '关闭',
    icon: 'uno-ep-close text-red-500',
    hoverClass: 'hover:bg-red-50 hover:text-red-500',
    show: !isAffix(selectedTag.value!),
    action: () => closeSelectedTag(selectedTag.value!)
  },
  {
    label: '关闭其他',
    icon: 'uno-ep-circle-close text-red-500',
    hoverClass: 'hover:bg-red-50 hover:text-red-500',
    action: () => closeOthersTags()
  },
  {
    label: '关闭全部',
    icon: 'uno-ep-circle-close text-red-500',
    hoverClass: 'hover:bg-red-50 hover:text-red-500',
    action: () => closeAllTags()
  }
])

// 处理菜单点击
const handleMenuClick = (item: MenuItem) => {
  item.action()
  visible.value = false
}

/* ================= 工具函数 ================= */
const isActive = (path: string) => path === route.path

const isAffix = (tag: TagView) => tag?.meta?.affix

const initTags = () => {
  const affixRoutes = router.getRoutes().filter((route) => route?.meta?.affix)
  for (const tag of affixRoutes) {
    if (!tag.meta.hidden) {
      const _tag = pick(tag, ['path', 'meta', 'query']) as TagView
      console.log('🚀 ~ initTags ~ _tag:', _tag)
      tagViewsStore.addVisitedView(_tag)
    }
  }
}

onMounted(() => {
  initTags()
  addTags()
})

onBeforeUpdate(() => {
  tagRefs.value = []
})
</script>

<style scoped>
:deep(.el-tabs--card .el-tabs__header) {
  height: 40px;
  border: none;
  margin: 0;
}
:deep(.el-tabs--card .el-tabs__nav-wrap) {
  margin-bottom: -5px;
  margin-left: 8px;
}
:deep(.el-tabs--card .el-tabs__nav) {
  border: 0;
}
:deep(.el-tabs--card .el-tabs__item) {
  height: 35px;
  padding: 0 10px;
  font-size: 14px;
  line-height: 35px;
  border: none;
  transition: all 0.3s;
}
:deep(.el-tabs--card .el-tabs__item a) {
  color: #444;
  text-decoration: none;
}
:deep(.el-tabs--card .el-tabs__item.is-active) {
  font-weight: bold;
  color: #333;
  background-color: var(--active-bg-color);
  border-top-right-radius: 6px;
  border-top-left-radius: 6px;
  position: relative;
}
:deep(.el-tabs--card .el-tabs__item.is-active::after) {
  content: '';
  position: absolute;
  bottom: 0;
  right: -8px;
  width: 8px;
  height: 8px;
  background-color: var(--active-bg-color);
  clip-path: path('M0,0 L0,8 L8,8 Q0,8 0,0 Z');
}
:deep(.el-tabs--card .el-tabs__item.is-active::before) {
  content: '';
  position: absolute;
  bottom: 0;
  left: -8px;
  width: 8px;
  height: 8px;
  background-color: var(--active-bg-color);
  clip-path: path('M8,0 L8,8 L0,8 Q8,8 8,0 Z');
}
:deep(.el-tabs--card .el-tabs__item:hover) {
  font-weight: bold;
  color: inherit;
}
</style>
