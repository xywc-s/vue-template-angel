<template>
  <el-tag :type="['正常', '启用'].includes(status) ? 'success' : 'danger'">
    {{ status }}
  </el-tag>
</template>

<script setup lang="ts">
defineProps({
  status: {
    type: String,
    default: '正常'
  }
})
</script>
