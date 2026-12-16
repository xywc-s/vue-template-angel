<template>
  <div class="data-card">
    <div class="card-head">
      <div class="card-title" :class="titleClass">
        {{ title }}
      </div>
      <div class="card-extra">
        <slot name="extra" />
      </div>
    </div>
    <div class="card-body" :class="bodyClass">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  title: string
  titleClass?: string
  bodyClass?: string
}

withDefaults(defineProps<Props>(), {
  titleClass: '',
  bodyClass: ''
})
</script>

<style scoped>
.data-card {
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color);
  border-radius: 12px;
  overflow: hidden;
}

.card-head {
  padding: 18px 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.card-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--el-text-color-primary);
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-title::before {
  content: '';
  width: 3px;
  height: 14px;
  background: var(--el-color-primary);
  border-radius: 2px;
}

.card-title.warn::before {
  background: var(--el-color-warning);
}

.card-title.danger::before {
  background: var(--el-color-danger);
}

.card-title.success::before {
  background: var(--el-color-success);
}

.card-body {
  padding: 20px 22px;
}
</style>
