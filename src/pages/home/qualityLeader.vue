<template>
  <div class="workbench-page">
    <!-- 页面头部 -->
    <div class="page-head">
      <div>
        <h1 class="page-title">
          质量
          <em>领导</em>
          工作台
        </h1>
        <p class="page-sub">集团级质量管控全局视图 · 2026年7月</p>
      </div>
      <div class="flex gap-10px">
        <Btn preset="reset">📥 导出月报</Btn>
        <Btn preset="primary">📊 深度分析</Btn>
      </div>
    </div>

    <!-- 时间周期选择 -->
    <div class="period-bar">
      <button class="period-btn">本周</button>
      <button class="period-btn active">本月</button>
      <button class="period-btn">本季</button>
      <button class="period-btn">本年</button>
      <button class="period-btn">自定义</button>
    </div>

    <!-- KPI 指标 -->
    <div class="kpi-strip-6">
      <KpiCard
        label="管控供应商"
        :value="128"
        trend="较上月 +3"
        trend-class="up"
        value-class="accent"
      />
      <KpiCard
        label="整体合格率"
        :value="98.6"
        unit="%"
        trend="较上月 ↑0.3%"
        trend-class="up"
        value-class="success-text"
      />
      <KpiCard label="资质临期" :value="17" trend="30天内到期" value-class="warning-text" />
      <KpiCard label="整改进行中" :value="6" trend="2项超期未闭环" value-class="warning-text" />
      <KpiCard
        label="不合格批次"
        :value="3"
        trend="较上月 ↑1"
        trend-class="down"
        value-class="danger-text"
      />
      <KpiCard label="风险供应商" :value="4" trend="需重点关注 ⚠️" :highlight="true" />
    </div>

    <!-- 各子公司质量指标对比 + 供应商评级分布 -->
    <div class="row-2">
      <DataCard title="各子公司质量指标对比">
        <template #extra>
          <span class="text-12px color-secondary">当月合格率</span>
        </template>
        <div class="company-list">
          <div v-for="item in companyComparison" :key="item.name" class="company-row">
            <div class="company-name">{{ item.name }}</div>
            <div class="company-bar-wrap">
              <div class="company-bar">
                <div
                  class="company-bar-inner"
                  :class="item.barClass"
                  :style="{ width: item.rate }"
                />
              </div>
              <div class="company-pct">{{ item.rate }}</div>
            </div>
            <div class="company-count">{{ item.count }}</div>
          </div>
        </div>
      </DataCard>

      <DataCard title="供应商评级分布">
        <div class="rating-summary">
          <div class="rating-chart">
            <EChart :option="ratingDonutOption" width="180px" height="180px" />
          </div>
          <div class="rating-legend">
            <div v-for="item in ratingData" :key="item.name" class="legend-row">
              <div class="legend-dot" :style="{ background: item.color }" />
              <span>{{ item.name }}</span>
              <div class="legend-val">{{ item.value }}</div>
            </div>
          </div>
        </div>
      </DataCard>
    </div>

    <!-- 集团月度合格率趋势 + 风险供应商 -->
    <div class="row-2-3">
      <DataCard title="集团月度合格率趋势">
        <template #extra>
          <span class="text-12px color-secondary">近12个月</span>
        </template>
        <EChart :option="trendLineOption" height="240px" />
      </DataCard>

      <DataCard title="风险供应商">
        <template #extra>
          <el-tag type="danger" size="small">4项预警</el-tag>
        </template>
        <el-table :data="riskSuppliers" stripe>
          <el-table-column prop="name" label="供应商" min-width="140" />
          <el-table-column label="风险" width="80">
            <template #default="{ row }">
              <el-tag :type="row.riskTag" size="small">{{ row.risk }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.statusTag" size="small">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </DataCard>
    </div>

    <!-- AI 质量情报分析 + 待审批事项 -->
    <div class="row-2">
      <div class="ai-block">
        <div class="ai-label">
          <span class="dot" />
          AI 质量情报分析
        </div>
        <div class="ai-text">
          本月集团整体合格率
          <span class="ai-highlight">98.6%</span>
          ，较上月上升0.3个百分点。主要风险集中在
          <span class="ai-highlight">河北公司</span>
          （合格率96.5%，低于集团均值2.1个百分点），其中
          <span class="ai-highlight">河北冀衡化工</span>
          连续两月不合格率偏高，建议启动
          <span class="ai-highlight">专项审核</span>
          。OEM事业部表现稳定，但
          <span class="ai-highlight">进口益生菌粉</span>
          标签合规性需持续关注。资质临期17项中，5项集中在7月15日前到期，需优先处理。
        </div>
        <div class="ai-actions">
          <Btn preset="primary" size="small">📋 查看完整报告</Btn>
          <button class="btn-outline">🔔 下发整改通知</button>
        </div>
      </div>

      <DataCard title="待审批事项">
        <template #extra>
          <span class="text-12px color-secondary">共 8 项</span>
        </template>
        <div class="approval-list">
          <div
            v-for="item in approvalItems"
            :key="item.title"
            class="approval-item"
            :class="item.borderClass"
          >
            <div class="approval-title">{{ item.title }}</div>
            <el-tag :type="item.tagType" size="small">{{ item.tag }}</el-tag>
            <span class="approval-time">{{ item.time }}</span>
          </div>
        </div>
      </DataCard>
    </div>

    <!-- 质量管控能力雷达图 + 物料风险分类 -->
    <div class="row-2">
      <DataCard title="质量管控能力雷达图">
        <template #extra>
          <span class="text-12px color-secondary">集团综合 vs 目标</span>
        </template>
        <EChart :option="radarOption" height="320px" />
      </DataCard>

      <DataCard title="物料风险分类">
        <template #extra>
          <span class="text-12px color-secondary">按物料大类统计</span>
        </template>
        <div class="material-risk">
          <EChart :option="materialDonutOption" height="180px" />
          <div class="risk-alert">
            <div class="risk-alert-title">高风险物料 TOP 3</div>
            <div class="risk-alert-list">
              <div class="risk-alert-item">
                ① 食品级氢氧化钠 · 合格率 97.2%
                <el-tag type="danger" size="small">高风险</el-tag>
              </div>
              <div class="risk-alert-item">
                ② 进口益生菌粉 · 标签合规存疑
                <el-tag type="warning" size="small">关注</el-tag>
              </div>
              <div class="risk-alert-item">
                ③ 工业级硫酸 · 交货延迟率 12%
                <el-tag type="warning" size="small">关注</el-tag>
              </div>
            </div>
          </div>
        </div>
      </DataCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { KpiCard, DataCard } from '@#/workbench'
import type { EChartsOption } from 'echarts'

definePage({
  name: 'home-quality-leader',
  meta: {
    title: '质量领导',
    sync: true,
    order: 1,
    icon: 'uno-ep-data-analysis'
  }
})

const companyComparison = ref([
  { name: '湖北公司', rate: '99.8%', count: '32家供应商', barClass: 'brand' },
  { name: '山东公司', rate: '99.6%', count: '28家供应商', barClass: 'success' },
  { name: '江苏公司', rate: '98.6%', count: '24家供应商', barClass: 'brand' },
  { name: '四川公司', rate: '99.1%', count: '18家供应商', barClass: 'success' },
  { name: '河北公司', rate: '96.5%', count: '15家供应商', barClass: 'warning' },
  { name: 'OEM事业部', rate: '99.3%', count: '11家供应商', barClass: 'brand' }
])

const ratingData = ref([
  { name: 'A级 · 优秀', value: 58, color: '#6366f1' },
  { name: 'B级 · 良好', value: 38, color: '#10b981' },
  { name: 'C级 · 合格', value: 19, color: '#f59e0b' },
  { name: 'D级 · 不合格', value: 13, color: '#ef4444' }
])

const ratingDonutOption = computed<EChartsOption>(() => ({
  tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
  series: [
    {
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['50%', '50%'],
      data: ratingData.value.map((item) => ({
        name: item.name,
        value: item.value,
        itemStyle: { color: item.color }
      })),
      label: { show: false }
    }
  ]
}))

const trendLineOption = computed<EChartsOption>(() => ({
  tooltip: { trigger: 'axis' },
  grid: { left: 50, right: 20, top: 30, bottom: 30 },
  xAxis: {
    type: 'category',
    data: ['8月', '9月', '10月', '11月', '12月', '1月', '2月', '3月', '4月', '5月', '6月', '7月']
  },
  yAxis: { type: 'value', min: 96, max: 100 },
  series: [
    {
      name: '合格率',
      type: 'line',
      smooth: true,
      data: [97.2, 97.8, 98.2, 98.5, 98.8, 99.0, 99.2, 99.1, 98.9, 98.8, 98.5, 98.6],
      areaStyle: { color: 'rgba(99, 102, 241, 0.1)' },
      itemStyle: { color: '#6366f1' },
      lineStyle: { width: 3 }
    }
  ]
}))

const radarOption = computed<EChartsOption>(() => ({
  radar: {
    indicator: [
      { name: '合格率', max: 100 },
      { name: '交货准时', max: 100 },
      { name: '资质合规', max: 100 },
      { name: '整改响应', max: 100 },
      { name: '服务水平', max: 100 },
      { name: '质量标准', max: 100 }
    ]
  },
  series: [
    {
      type: 'radar',
      data: [
        {
          value: [93, 88, 85, 76, 82, 89],
          name: '集团实际',
          areaStyle: { color: 'rgba(99, 102, 241, 0.2)' },
          itemStyle: { color: '#6366f1' }
        },
        {
          value: [80, 80, 80, 80, 80, 80],
          name: '目标基线',
          lineStyle: { type: 'dashed' },
          itemStyle: { color: '#d4d1c7' }
        }
      ]
    }
  ]
}))

const materialDonutOption = computed<EChartsOption>(() => ({
  tooltip: { trigger: 'item' },
  series: [
    {
      type: 'pie',
      radius: ['40%', '70%'],
      data: [
        { name: '化工原料', value: 35, itemStyle: { color: '#6366f1' } },
        { name: '食品原料', value: 23, itemStyle: { color: '#10b981' } },
        { name: '包装材料', value: 18, itemStyle: { color: '#f59e0b' } },
        { name: 'OEM物料', value: 13, itemStyle: { color: '#3b82f6' } }
      ],
      label: { show: false }
    }
  ]
}))

const riskSuppliers = ref([
  { name: '河北冀衡化工', risk: '高', riskTag: 'danger', status: '整改中', statusTag: 'danger' },
  {
    name: '贸联优品贸易',
    risk: '中',
    riskTag: 'warning',
    status: '资质临期',
    statusTag: 'warning'
  },
  { name: '华南食品包装', risk: '中', riskTag: 'warning', status: '合格率↓', statusTag: 'warning' },
  { name: '远东益生菌', risk: '低', riskTag: '', status: '监控', statusTag: 'info' }
])

const approvalItems = ref([
  {
    title: '河北冀衡整改方案审批',
    tag: '紧急',
    tagType: 'danger',
    time: '2天前',
    borderClass: 'border-danger'
  },
  {
    title: 'OEM供应商准入审批',
    tag: '重要',
    tagType: 'warning',
    time: '3天前',
    borderClass: 'border-warning'
  },
  {
    title: '绩效考核方案修订',
    tag: '常规',
    tagType: '',
    time: '5天前',
    borderClass: 'border-primary'
  },
  {
    title: '湖北宜化年度续审',
    tag: '标准',
    tagType: 'success',
    time: '1周前',
    borderClass: 'border-success'
  }
])
</script>

<style scoped>
.workbench-page {
  margin: 0 auto;
}

.page-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 24px;
}

.page-title {
  font-family: 'Noto Serif SC', serif;
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--el-text-color-primary);
  margin: 0;
}

.page-title em {
  font-style: normal;
  color: var(--el-color-primary);
}

.page-sub {
  font-size: 13px;
  color: var(--el-text-color-secondary);
  margin-top: 4px;
}

.period-bar {
  display: flex;
  gap: 6px;
  margin-bottom: 24px;
}

.period-btn {
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  background: var(--el-fill-color-light);
  color: var(--el-text-color-secondary);
  border: 1px solid var(--el-border-color-lighter);
  cursor: pointer;
}

.period-btn.active {
  background: var(--el-color-primary);
  color: #fff;
  border-color: var(--el-color-primary);
}

.kpi-strip-6 {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
  margin-bottom: 28px;
}

.row-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 28px;
}

.row-2-3 {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-bottom: 28px;
}

.company-list {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.company-row {
  display: flex;
  align-items: center;
  padding: 14px 0;
  gap: 16px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.company-row:last-child {
  border-bottom: none;
}

.company-name {
  font-weight: 600;
  color: var(--el-text-color-primary);
  width: 120px;
  flex-shrink: 0;
}

.company-bar-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.company-bar {
  height: 8px;
  border-radius: 4px;
  background: var(--el-fill-color);
  position: relative;
  width: 100%;
}

.company-bar-inner {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.company-bar-inner.brand {
  background: linear-gradient(90deg, var(--el-color-primary), #a5b4fc);
}

.company-bar-inner.success {
  background: linear-gradient(90deg, var(--el-color-success), #34d399);
}

.company-bar-inner.warning {
  background: linear-gradient(90deg, var(--el-color-warning), #fbbf24);
}

.company-pct {
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  width: 48px;
  text-align: right;
}

.company-count {
  font-size: 11px;
  color: var(--el-text-color-secondary);
  width: 80px;
  text-align: right;
}

.rating-summary {
  display: flex;
  align-items: center;
  gap: 20px;
}

.rating-chart {
  flex-shrink: 0;
  width: 180px;
  height: 180px;
}

.rating-legend {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.legend-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  flex-shrink: 0;
}

.legend-val {
  font-family: 'JetBrains Mono', monospace;
  font-weight: 600;
  color: var(--el-text-color-primary);
  margin-left: auto;
}

.ai-block {
  background: linear-gradient(135deg, #0f0f1a 0%, #131326 100%);
  border-radius: 12px;
  padding: 28px 26px;
  color: #e7e7f0;
  position: relative;
  overflow: hidden;
}

.ai-block::after {
  content: 'AI';
  position: absolute;
  right: 20px;
  bottom: 16px;
  font-family: 'Noto Serif SC', serif;
  font-size: 64px;
  font-weight: 900;
  color: rgba(99, 102, 241, 0.08);
  letter-spacing: -0.04em;
}

.ai-label {
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #8b8ba3;
  font-weight: 600;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.ai-label .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--el-color-primary);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.4;
  }
}

.ai-text {
  font-size: 14px;
  line-height: 1.7;
  color: #c8c8e0;
}

.ai-highlight {
  color: #a5b4fc;
  font-weight: 600;
}

.ai-actions {
  margin-top: 16px;
  display: flex;
  gap: 10px;
}

.btn-outline {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 14px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.08);
  color: #c8c8e0;
  border: 1px solid rgba(255, 255, 255, 0.12);
  cursor: pointer;
}

.approval-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.approval-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: var(--el-fill-color-lighter);
  border-radius: 8px;
  border-left: 3px solid var(--el-color-primary);
}

.approval-item.border-danger {
  border-left-color: var(--el-color-danger);
}

.approval-item.border-warning {
  border-left-color: var(--el-color-warning);
}

.approval-item.border-success {
  border-left-color: var(--el-color-success);
}

.approval-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  flex: 1;
}

.approval-time {
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.material-risk {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.risk-alert {
  background: var(--el-fill-color-lighter);
  border-radius: 8px;
  border-left: 3px solid var(--el-color-warning);
  padding: 14px 16px;
}

.risk-alert-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  margin-bottom: 8px;
}

.risk-alert-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.risk-alert-item {
  font-size: 12px;
  color: var(--el-text-color-regular);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.color-secondary {
  color: var(--el-text-color-secondary);
}

.accent {
  color: var(--el-color-primary) !important;
}

.success-text {
  color: var(--el-color-success) !important;
}

.warning-text {
  color: var(--el-color-warning) !important;
}

.danger-text {
  color: var(--el-color-danger) !important;
}
</style>
