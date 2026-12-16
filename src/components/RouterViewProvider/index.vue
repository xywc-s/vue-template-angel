<template>
  <slot />
</template>

<script setup lang="ts">
import { provide } from 'vue'
import { RouterViewContextKey } from './index'

defineOptions({ name: 'RouterViewProvider' })

const props = defineProps<{
  component: any
  route: any
}>()

provide(RouterViewContextKey, {
  Component: toRef(props, 'component'),
  route: toRef(props, 'route')
})
</script>
