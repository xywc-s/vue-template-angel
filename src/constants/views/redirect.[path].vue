<template><div></div></template>
<script lang="ts" setup>
import { onBeforeMount } from 'vue'
import { useRoute } from 'vue-router'
import router from '@/plugins/router'

definePage({
  name: 'redirect',
  props: true,
  meta: {
    title: '重定向',
    hidden: true,
    whiteList: true,
    noCache: true
  }
})

const route = useRoute()

onBeforeMount(async () => {
  const { params, query } = route
  const { path } = params as { path: string }
  console.log('🚀 ~ path:', path)
  router.push({
    path,
    query
  })
})
</script>
