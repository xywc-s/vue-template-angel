<template>
  <div class="kpi-card" :class="{ highlight }">
    <div class="kpi-accent" />
    <div class="kpi-label">{{ label }}</div>
    <div class="kpi-value" :class="valueClass">
      {{ value }}<small v-if="unit">{{ unit }}</small>
    </div>
    <div v-if="trend" class="kpi-trend" :class="trendClass">
      {{ trend }}
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  label: string
  value: string | number
  unit?: string
  trend?: string
  trendClass?: 'up' | 'down' | ''
  valueClass?: string
  highlight?: boolean
}

withDefaults(defineProps<Props>(), {
  unit: '',
  trend: '',
  trendClass: '',
  valueClass: '',
  highlight: false
})
</script>

<style scoped>
.kpi-card {
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color);
  border-radius: 12px;
  padding: 18px 22px;
  position: relative;
  overflow: hidden;
}

.kpi-accent {
  position: absolute;
  right: -12px;
  top: -12px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  opacity: 0.08;
  background: var(--el-color-primary);
}

.kpi-card:nth-child(2) .kpi-accent {
  background: var(--el-color-success);
}

.kpi-card:nth-child(3) .kpi-accent {
  background: var(--el-color-warning);
}

.kpi-card:nth-child(4) .kpi-accent {
  background: var(--el-color-info);
}

.kpi-label {
  font-size: 11px;
  color: var(--el-text-color-secondary);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  font-weight: 600;
  margin-bottom: 10px;
}

.kpi-value {
  font-family: 'Noto Serif SC', serif;
  font-size: 30px;
  font-weight: 700;
  line-height: 1;
  color: var(--el-text-color-primary);
  letter-spacing: -0.02em;
}

.kpi-value small {
  font-size: 13px;
  color: var(--el-text-color-secondary);
  font-weight: 500;
  margin-left: 2px;
  font-family: var(--el-font-family);
}

.kpi-trend {
  font-size: 11px;
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--el-text-color-secondary);
}

.kpi-trend.up {
  color: var(--el-color-success);
}

.kpi-trend.down {
  color: var(--el-color-danger);
}

.kpi-card.highlight {
  background: linear-gradient(135deg, #1e1b4b 0%, #312e81 100%);
  color: #fff;
  border-color: #1e1b4b;
}

.kpi-card.highlight .kpi-label {
  color: rgba(255, 255, 255, 0.6);
}

.kpi-card.highlight .kpi-value {
  color: #fff;
}

.kpi-card.highlight .kpi-trend {
  color: #a5b4fc;
}

.kpi-card.highlight .kpi-accent {
  background: #fff;
}
</style>
