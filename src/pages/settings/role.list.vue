<template>
  <RoleTableGrid></RoleTableGrid>
</template>

<script setup lang="ts">
import RoleTableGrid from '@@/role/components/RoleTableGrid.vue'
defineOptions({
  name: 'RoleList'
})
definePage({
  name: 'role-list',
  meta: {
    title: '角色',
    order: 1
  }
})
</script>
