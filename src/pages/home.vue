<template>
  <RouterView></RouterView>
</template>
<script setup lang="ts">
definePage({
  name: 'home',
  meta: {
    title: '工作台',
    // 排序（数值越小越靠前）
    order: 1,
    icon: 'uno-ep-user',
    affix: true,
    noCache: true
  }
})
</script>
