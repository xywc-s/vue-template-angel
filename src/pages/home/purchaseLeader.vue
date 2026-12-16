<template>
  <div class="workbench-page">
    <!-- 页面头部 -->
    <div class="page-head">
      <div>
        <h1 class="page-title">
          采购
          <em>领导</em>
          工作台
        </h1>
        <p class="page-sub">供应链质量与采购风险全景视图 · 2026年7月</p>
      </div>
      <div class="flex gap-10px">
        <Btn preset="reset">📥 导出采购月报</Btn>
        <Btn preset="primary">📊 深度分析</Btn>
      </div>
    </div>

    <!-- 时间周期选择 -->
    <div class="period-bar">
      <button class="period-btn">本周</button>
      <button class="period-btn active">本月</button>
      <button class="period-btn">本季</button>
      <button class="period-btn">本年</button>
    </div>

    <!-- KPI 指标 -->
    <div class="kpi-strip-6">
      <KpiCard
        label="采购供应商"
        :value="128"
        trend="较上月 +3"
        trend-class="up"
        value-class="info"
      />
      <KpiCard
        label="采购合格率"
        :value="98.6"
        unit="%"
        trend="较上月 ↑0.3%"
        trend-class="up"
        value-class="success-text"
      />
      <KpiCard
        label="交货准时率"
        :value="95.8"
        unit="%"
        trend="较上月 ↓1.2%"
        trend-class="down"
        value-class="success-text"
      />
      <KpiCard label="临期资质" :value="17" trend="影响采购 ⚠" value-class="warning-text" />
      <KpiCard label="待准入审批" :value="3" trend="2项超期未审" value-class="info" />
      <KpiCard label="供应链风险指数" :value="42" trend="中等风险 · 需关注" :highlight="true" />
    </div>

    <!-- 物料供应质量分析 + 供应商风险预警 -->
    <div class="row-2">
      <DataCard title="物料供应质量分析">
        <template #extra>
          <span class="text-12px color-secondary">按物料大类</span>
        </template>
        <div class="material-list">
          <div v-for="item in materialQuality" :key="item.name" class="material-row">
            <div class="material-name">{{ item.name }}</div>
            <div class="material-bar-wrap">
              <div class="material-bar">
                <div
                  class="material-bar-inner"
                  :style="{ width: item.rate, background: item.gradient }"
                />
              </div>
              <div class="material-pct" :style="{ color: item.color }">{{ item.rate }}</div>
            </div>
            <div class="material-info">{{ item.info }}</div>
          </div>
        </div>
      </DataCard>

      <DataCard title="供应商风险预警">
        <template #extra>
          <el-tag type="danger" size="small">4项风险</el-tag>
        </template>
        <div class="risk-supplier-list">
          <div
            v-for="item in riskSuppliers"
            :key="item.name"
            class="risk-row"
            :class="`risk-${item.level}`"
          >
            <div class="risk-avatar" :style="{ background: item.avatarBg }">{{ item.abbr }}</div>
            <div class="risk-info">
              <div class="risk-name">{{ item.name }}</div>
              <div class="risk-meta">{{ item.meta }}</div>
            </div>
            <div class="risk-right">
              <div class="risk-rate" :style="{ color: item.rateColor }">{{ item.rate }}</div>
              <el-tag :type="item.tagType" size="small">{{ item.tag }}</el-tag>
            </div>
          </div>
        </div>
      </DataCard>
    </div>

    <!-- 月度采购质量趋势 + 采购审批队列 -->
    <div class="row-2-3">
      <DataCard title="月度采购质量趋势">
        <template #extra>
          <span class="text-12px color-secondary">合格率 + 交货准时率</span>
        </template>
        <EChart :option="trendLineOption" height="220px" />
      </DataCard>

      <DataCard title="采购审批队列">
        <template #extra>
          <el-tag type="info" size="small">8项待办</el-tag>
        </template>
        <el-table :data="approvalQueue" stripe size="small">
          <el-table-column prop="title" label="事项" min-width="150" show-overflow-tooltip />
          <el-table-column label="类型" width="100">
            <template #default="{ row }">
              <el-tag :type="row.typeTag" size="small">{{ row.type }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="优先级" width="80">
            <template #default="{ row }">
              <el-tag :type="row.priorityTag" size="small">{{ row.priority }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </DataCard>
    </div>

    <!-- AI 采购风险分析 + 质量成本影响分析 -->
    <div class="row-2">
      <div class="ai-block">
        <div class="ai-label">
          <span class="dot" />
          AI 采购风险分析
        </div>
        <div class="ai-text">
          本月供应链整体风险指数
          <span class="ai-info">42</span>
          （中等），较上月上升3个点。主要风险来自
          <span class="ai-highlight">交货准时率下降</span>
          （95.8%，较上月↓1.2%），其中
          <span class="ai-highlight">河北公司</span>
          延迟率最高达12%。建议：①
          <span class="ai-info">河北冀衡</span>
          整改超期5天，应启动备选供应商切换预案；②
          <span class="ai-info">贸联优品</span>
          3项资质本月到期，若不续期将影响贸易物料供应，需紧急通知；③
          包装材料类合格率连续3月下滑，应考虑引入
          <span class="ai-info">新供应商</span>
          分散风险。预估潜在损失：
          <span class="ai-highlight">¥28.5万</span>
          （延迟导致的产线停工+不合格品返工成本）。
        </div>
        <div class="ai-actions">
          <Btn preset="primary" size="small">📋 风险预案</Btn>
          <button class="btn-outline">🔄 供应商切换</button>
        </div>
      </div>

      <DataCard title="质量成本影响分析">
        <div class="cost-summary">
          <div class="cost-item">
            <div class="cost-val danger">¥8.5万</div>
            <div class="cost-label">不合格品返工</div>
          </div>
          <div class="cost-item">
            <div class="cost-val warning">¥12万</div>
            <div class="cost-label">延迟停工损失</div>
          </div>
          <div class="cost-item">
            <div class="cost-val info">¥8万</div>
            <div class="cost-label">整改管理成本</div>
          </div>
        </div>
        <div class="cost-total">
          <div class="cost-total-title">本月质量总成本：¥28.5万</div>
          <div class="cost-total-sub">较上月 ↑¥3.2万 · 主要增量来自河北冀衡延迟停工</div>
        </div>
        <div class="cost-breakdown">
          <div class="breakdown-item">
            <span class="breakdown-dot danger" />
            不合格品返工占比 30% · 食品级硫酸铵菌落超标 ¥3.5万
          </div>
          <div class="breakdown-item">
            <span class="breakdown-dot warning" />
            延迟停工占比 42% · 河北冀衡交货延迟 ¥7万
          </div>
          <div class="breakdown-item">
            <span class="breakdown-dot info" />
            整改管理占比 28% · 资质审核+整改跟踪 ¥8万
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
  name: 'home-purchase-leader',
  meta: {
    title: '采购领导',
    sync: true,
    order: 3,
    icon: 'uno-ep-shopping-cart'
  }
})

const materialQuality = ref([
  {
    name: '化工原料',
    rate: '98.6%',
    info: '35种 · 58家',
    gradient: 'linear-gradient(90deg, #3b82f6, #60a5fa)',
    color: '#3b82f6'
  },
  {
    name: '食品原料',
    rate: '99.5%',
    info: '23种 · 32家',
    gradient: 'linear-gradient(90deg, #10b981, #34d399)',
    color: '#10b981'
  },
  {
    name: '包装材料',
    rate: '97.8%',
    info: '18种 · 15家',
    gradient: 'linear-gradient(90deg, #f59e0b, #fbbf24)',
    color: '#f59e0b'
  },
  {
    name: 'OEM物料',
    rate: '99.3%',
    info: '13种 · 11家',
    gradient: 'linear-gradient(90deg, #10b981, #34d399)',
    color: '#10b981'
  },
  {
    name: '贸易物料',
    rate: '96.5%',
    info: '7种 · 12家',
    gradient: 'linear-gradient(90deg, #ef4444, #f87171)',
    color: '#ef4444'
  }
])

const riskSuppliers = ref([
  {
    name: '河北冀衡化工',
    abbr: '冀',
    meta: '合格率96.5% · 连续2月超标 · 整改未响应',
    rate: '96.5%',
    rateColor: '#ef4444',
    tag: '高风险',
    tagType: 'danger',
    level: 'high',
    avatarBg: 'linear-gradient(135deg, #ef4444, #f87171)'
  },
  {
    name: '贸联优品贸易',
    abbr: '贸',
    meta: '3项资质临期 · 合格率97.6% · 交货延迟12%',
    rate: '97.6%',
    rateColor: '#f59e0b',
    tag: '中风险',
    tagType: 'warning',
    level: 'medium',
    avatarBg: 'linear-gradient(135deg, #f59e0b, #fbbf24)'
  },
  {
    name: '华南食品包装',
    abbr: '华',
    meta: '合格率97.2% · 连续3月下降 · 包装材料类',
    rate: '97.2%',
    rateColor: '#f59e0b',
    tag: '中风险',
    tagType: 'warning',
    level: 'medium',
    avatarBg: 'linear-gradient(135deg, #3b82f6, #60a5fa)'
  },
  {
    name: '远东益生菌',
    abbr: '远',
    meta: '新准入 · OEM类 · 标签合规存疑',
    rate: '待评估',
    rateColor: '#909399',
    tag: '监控',
    tagType: 'info',
    level: 'low',
    avatarBg: 'linear-gradient(135deg, #6366f1, #a78bfa)'
  }
])

const trendLineOption = computed<EChartsOption>(() => ({
  tooltip: { trigger: 'axis' },
  legend: { bottom: 0, data: ['合格率', '交货准时率'] },
  grid: { left: 50, right: 20, top: 20, bottom: 50 },
  xAxis: {
    type: 'category',
    data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月']
  },
  yAxis: { type: 'value', min: 94, max: 100 },
  series: [
    {
      name: '合格率',
      type: 'line',
      smooth: true,
      data: [98.0, 98.2, 98.5, 98.4, 98.7, 98.5, 98.6],
      itemStyle: { color: '#3b82f6' },
      lineStyle: { width: 2.5 },
      areaStyle: { color: 'rgba(59, 130, 246, 0.1)' }
    },
    {
      name: '交货准时率',
      type: 'line',
      smooth: true,
      data: [96.5, 96.8, 97.0, 97.2, 97.5, 97.0, 95.8],
      itemStyle: { color: '#10b981' },
      lineStyle: { width: 2 }
    }
  ]
}))

const approvalQueue = ref([
  {
    title: '河北冀衡整改方案审批',
    type: '准入审批',
    typeTag: 'info',
    priority: '紧急',
    priorityTag: 'danger'
  },
  {
    title: 'OEM酵母供应商准入',
    type: '准入审批',
    typeTag: 'info',
    priority: '重要',
    priorityTag: 'warning'
  },
  {
    title: '贸联优品资质临期处理',
    type: '资质管理',
    typeTag: 'warning',
    priority: '重要',
    priorityTag: 'warning'
  },
  { title: '包装材料价格谈判', type: '采购决策', typeTag: '', priority: '常规', priorityTag: '' },
  {
    title: '湖北宜化年度续审确认',
    type: '准入审批',
    typeTag: 'info',
    priority: '标准',
    priorityTag: 'success'
  }
])
</script>

<style scoped>
.workbench-page {
  /* padding: 28px 32px 64px; */
  /* max-width: 1440px; */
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
  color: #3b82f6;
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
  background: #3b82f6;
  color: #fff;
  border-color: #3b82f6;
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

.material-list {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.material-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 0;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.material-row:last-child {
  border-bottom: none;
}

.material-name {
  font-weight: 600;
  color: var(--el-text-color-primary);
  width: 100px;
  flex-shrink: 0;
}

.material-bar-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.material-bar {
  height: 8px;
  border-radius: 4px;
  background: var(--el-fill-color);
  width: 100%;
}

.material-bar-inner {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.material-pct {
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
  font-weight: 600;
  width: 48px;
  text-align: right;
}

.material-info {
  font-size: 11px;
  color: var(--el-text-color-secondary);
  width: 100px;
  text-align: right;
}

.risk-supplier-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.risk-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
  position: relative;
}

.risk-row::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  border-radius: 2px 0 0 2px;
}

.risk-row.risk-high::before {
  background: var(--el-color-danger);
}

.risk-row.risk-medium::before {
  background: var(--el-color-warning);
}

.risk-row.risk-low::before {
  background: var(--el-color-info);
}

.risk-avatar {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  font-family: 'JetBrains Mono', monospace;
  flex-shrink: 0;
}

.risk-info {
  flex: 1;
}

.risk-name {
  font-weight: 700;
  color: var(--el-text-color-primary);
  font-size: 14px;
}

.risk-meta {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-top: 2px;
}

.risk-right {
  text-align: right;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.risk-rate {
  font-family: 'JetBrains Mono', monospace;
  font-weight: 700;
  font-size: 14px;
}

.ai-block {
  background: linear-gradient(135deg, #0f0f1a 0%, #1a1a3a 40%, #1e2a50 100%);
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
  color: rgba(59, 130, 246, 0.08);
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
  background: #3b82f6;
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

.ai-info {
  color: #60a5fa;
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

.cost-summary {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.cost-item {
  flex: 1;
  padding: 16px;
  background: var(--el-fill-color-lighter);
  border-radius: 8px;
  text-align: center;
}

.cost-val {
  font-family: 'JetBrains Mono', monospace;
  font-size: 24px;
  font-weight: 700;
}

.cost-val.danger {
  color: var(--el-color-danger);
}

.cost-val.warning {
  color: var(--el-color-warning);
}

.cost-val.info {
  color: #3b82f6;
}

.cost-label {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-top: 4px;
}

.cost-total {
  padding: 14px 16px;
  background: var(--el-fill-color-lighter);
  border-radius: 8px;
  border-left: 3px solid #3b82f6;
  margin-bottom: 12px;
}

.cost-total-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.cost-total-sub {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-top: 4px;
}

.cost-breakdown {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.breakdown-item {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  display: flex;
  align-items: center;
  gap: 6px;
}

.breakdown-dot {
  width: 8px;
  height: 8px;
  border-radius: 2px;
  flex-shrink: 0;
}

.breakdown-dot.danger {
  background: var(--el-color-danger);
}

.breakdown-dot.warning {
  background: var(--el-color-warning);
}

.breakdown-dot.info {
  background: #3b82f6;
}

.color-secondary {
  color: var(--el-text-color-secondary);
}

.text-12px {
  font-size: 12px;
}

.info {
  color: #3b82f6 !important;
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
