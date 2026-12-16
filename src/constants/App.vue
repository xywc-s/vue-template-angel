<template>
  <ElConfigProvider :locale="locale">
    <component :is="layouts[$route.meta.layout ?? layout]">
      <router-view></router-view>
    </component>
  </ElConfigProvider>
</template>

<script lang="ts" setup>
import { ElConfigProvider } from 'element-plus'
import { en, zhCn } from 'element-plus/es/locales'
import { computed } from 'vue'
import { useLanguage } from '@angelyeast/micro-frontend'
import { useAppStore } from '@/stores/app'
// import FloatMenus from '@/layouts/float-menus.vue'
import SideMenus from '@/layouts/side-menus.vue'
import Blank from '@/layouts/blank.vue'

const layouts = {
  // [FloatMenus.name as string]: FloatMenus,
  [SideMenus.name as string]: SideMenus,
  [Blank.name as string]: Blank
}

const { layout } = storeToRefs(useAppStore())
const locale = computed(() => (useLanguage().isLanguage('en') ? en : zhCn))
</script>
