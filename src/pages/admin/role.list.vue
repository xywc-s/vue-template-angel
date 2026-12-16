<template>
  <RoleTableGrid role-type="默认角色"></RoleTableGrid>
</template>

<script setup lang="ts">
import RoleTableGrid from '@@/role/components/RoleTableGrid.vue'
definePage({
  name: 'admin-role-list',
  meta: {
    title: '角色',
    order: 3
  }
})
</script>
