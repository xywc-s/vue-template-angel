<template>
  <div class="workbench-page">
    <!-- 页面头部 -->
    <div class="page-head">
      <div>
        <h1 class="page-title">
          采购
          <em>业务</em>
          工作台
        </h1>
        <p class="page-sub">个人采购对接概览 · 质量预警 · 供应商动态与投诉跟踪</p>
      </div>
      <div class="flex gap-10px">
        <Btn preset="reset">📋 导出报表</Btn>
        <Btn preset="primary">＋ 新增供应商</Btn>
      </div>
    </div>

    <!-- KPI 指标 -->
    <div class="kpi-strip">
      <KpiCard
        label="个人对接供应商"
        :value="18"
        unit="家"
        trend="↑ 较上月 +2 家"
        trend-class="up"
      />
      <KpiCard
        label="临期资质数量"
        :value="5"
        unit="项"
        trend="↓ 较上月 +1 项，需关注"
        trend-class="down"
      />
      <KpiCard
        label="货物清单异常"
        :value="7"
        unit="条"
        trend="↑ 较上月 +3 条，需紧急处理"
        trend-class="down"
        :highlight="true"
      />
      <KpiCard label="待整改供应商" :value="3" unit="家" trend="↓ 与上月持平" />
    </div>

    <!-- 供应商产品不合格预警 + 供应商交货时间预警 -->
    <div class="row-2">
      <DataCard title="供应商产品不合格预警" title-class="danger">
        <template #extra>
          <el-tag type="danger" size="small">4 项预警</el-tag>
        </template>
        <div class="warn-list">
          <div
            v-for="item in qualityWarnings"
            :key="item.title"
            class="warn-card"
            :class="`level-${item.level}`"
          >
            <div class="warn-icon" :class="item.level">{{ item.icon }}</div>
            <div class="warn-content">
              <div class="warn-title">{{ item.title }}</div>
              <div class="warn-desc">{{ item.desc }}</div>
              <div class="warn-meta">{{ item.meta }}</div>
            </div>
            <div class="warn-action">
              <el-button text :type="item.level === 'danger' ? 'danger' : 'primary'" size="small">
                查看详情
              </el-button>
              <el-button v-if="item.showAction" size="small">{{ item.actionText }}</el-button>
            </div>
          </div>
        </div>
      </DataCard>

      <DataCard title="供应商交货时间预警" title-class="warn">
        <template #extra>
          <el-tag type="warning" size="small">3 项预警</el-tag>
        </template>
        <div class="warn-list">
          <div
            v-for="item in deliveryWarnings"
            :key="item.title"
            class="warn-card"
            :class="`level-${item.level}`"
          >
            <div class="warn-icon" :class="item.level">⏱</div>
            <div class="warn-content">
              <div class="warn-title">{{ item.title }}</div>
              <div class="warn-desc">{{ item.desc }}</div>
              <div class="progress-row">
                <span class="progress-label">合格率影响</span>
                <el-progress
                  :percentage="item.impactRate"
                  :color="item.progressColor"
                  :show-text="false"
                  style="width: 120px"
                />
                <span class="progress-val">{{ item.impactRate }}%</span>
              </div>
              <div class="warn-meta">{{ item.meta }}</div>
            </div>
            <div class="warn-action">
              <el-button text type="danger" size="small">催办</el-button>
              <el-button text type="primary" size="small">协商</el-button>
            </div>
          </div>
        </div>
        <div class="delivery-stat">
          交货准时率统计：本月
          <span class="stat-val">87.3%</span>
          · 目标
          <span class="stat-target">95%</span>
        </div>
      </DataCard>
    </div>

    <!-- 近期供应商动态 -->
    <DataCard title="近期供应商动态" class="mb-20px">
      <template #extra>
        <div class="flex gap-10px">
          <el-button size="small">筛选</el-button>
          <el-button size="small">导出</el-button>
        </div>
      </template>
      <el-table :data="recentSupply" stripe>
        <el-table-column type="index" label="#" width="50" />
        <el-table-column prop="supplierId" label="供应商编号" width="140" />
        <el-table-column prop="supplierName" label="供应商名称" min-width="180" />
        <el-table-column prop="materialName" label="最近供货物料" min-width="140" />
        <el-table-column prop="supplyDate" label="最近供货日期" width="120" />
        <el-table-column prop="batch" label="供货批次" width="130" />
        <el-table-column label="合格状态" width="120">
          <template #default="{ row }">
            <el-tag :type="row.statusTag" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button text :type="row.status === '不合格' ? 'danger' : 'primary'" size="small">
              {{ row.status === '不合格' ? '查看原因' : '查看报告' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </DataCard>

    <!-- 供应商投诉 -->
    <DataCard title="供应商投诉" title-class="warn" class="mb-20px">
      <template #extra>
        <div class="flex gap-10px">
          <el-button type="primary" size="small">＋ 新增投诉</el-button>
          <el-button size="small">筛选</el-button>
        </div>
      </template>
      <el-table :data="complaints" stripe>
        <el-table-column type="index" label="#" width="50" />
        <el-table-column prop="materialId" label="物料编号" width="140" />
        <el-table-column prop="materialName" label="物料名称" min-width="140" />
        <el-table-column prop="supplierId" label="供应商编号" width="140" />
        <el-table-column prop="supplierName" label="供应商名称" min-width="140" />
        <el-table-column prop="issue" label="投诉问题" min-width="160" show-overflow-tooltip />
        <el-table-column label="检验问题来源" width="180">
          <template #default="{ row }">
            <el-tag :type="row.sourceTag" size="small">{{ row.source }}</el-tag>
            <div class="text-11px color-secondary mt-3px">{{ row.report }}</div>
          </template>
        </el-table-column>
        <el-table-column label="处理进度" width="150">
          <template #default="{ row }">
            <div class="complaint-status" :class="row.progressClass">
              <span class="complaint-dot" :class="row.progressClass" />
              {{ row.progress }}
            </div>
            <el-progress
              :percentage="row.percentage"
              :color="row.progressColor"
              :show-text="false"
              class="mt-6px"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="80">
          <template #default="{ row }">
            <el-button text :type="row.actionType" size="small">{{ row.action }}</el-button>
          </template>
        </el-table-column>
      </el-table>
    </DataCard>

    <!-- 临期资质清单 + 待整改供应商跟踪 -->
    <div class="row-2">
      <DataCard title="临期资质清单" title-class="warn">
        <template #extra>
          <el-tag type="warning" size="small">5 项临期</el-tag>
        </template>
        <el-table :data="expiringCerts" stripe>
          <el-table-column prop="supplierName" label="供应商" min-width="140" />
          <el-table-column prop="certName" label="资质名称" min-width="140" />
          <el-table-column prop="expireDate" label="到期日期" width="120" />
          <el-table-column label="剩余天数" width="100">
            <template #default="{ row }">
              <el-tag :type="row.daysTag" size="small">{{ row.daysLeft }} 天</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120">
            <template #default="{ row }">
              <el-button text :type="row.actionType" size="small">{{ row.action }}</el-button>
            </template>
          </el-table-column>
        </el-table>
      </DataCard>

      <DataCard title="待整改供应商跟踪" title-class="danger">
        <template #extra>
          <el-tag type="danger" size="small">3 家待整改</el-tag>
        </template>
        <div class="correction-list">
          <div
            v-for="item in corrections"
            :key="item.title"
            class="warn-card"
            :class="`level-${item.level}`"
          >
            <div class="warn-icon" :class="item.level">!</div>
            <div class="warn-content">
              <div class="warn-title">{{ item.title }}</div>
              <div class="warn-desc">{{ item.desc }}</div>
              <div class="progress-row">
                <span class="progress-label">整改进度</span>
                <el-progress
                  :percentage="item.progress"
                  :color="item.progressColor"
                  :show-text="false"
                  style="width: 120px"
                />
                <span class="progress-val">{{ item.progress }}%</span>
              </div>
              <div class="warn-meta">{{ item.meta }}</div>
            </div>
            <div class="warn-action">
              <el-button text type="primary" size="small">{{ item.action }}</el-button>
            </div>
          </div>
        </div>
      </DataCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { KpiCard, DataCard } from '@#/workbench'

definePage({
  name: 'home-purchase-staff',
  meta: {
    title: '采购业务',
    sync: true,
    order: 4,
    icon: 'uno-ep-goods'
  }
})

const qualityWarnings = ref([
  {
    title: '食品级硫酸铵 · 菌落总数超标',
    desc: '湖北宜化化工供应的食品级硫酸铵检测菌落总数 4500 CFU/g，超出标准限值 3000 CFU/g',
    meta: 'SUP-2024001 · 检测日期 2026-06-28 · 批次 BH-0628-03',
    level: 'danger',
    icon: '!',
    showAction: true,
    actionText: '下发处理'
  },
  {
    title: '食品级氢氧化钠 · 重金属残留超标',
    desc: '河北冀衡化工供应的食品级氢氧化钠铅含量 3.2mg/kg，超出标准限值 2.0mg/kg',
    meta: 'SUP-2024006 · 检测日期 2026-06-25 · 批次 BH-0625-07',
    level: 'danger',
    icon: '!',
    showAction: true,
    actionText: '下发处理'
  },
  {
    title: '进口益生菌粉 · 标签信息不合格',
    desc: '贸联优品供应的进口益生菌粉中文标签缺少生产日期标注，不符合 GB 7718 要求',
    meta: 'SUP-2024008 · 检测日期 2026-06-22 · 批次 BH-0622-12',
    level: 'warning',
    icon: '⚠',
    showAction: true,
    actionText: '跟进'
  },
  {
    title: '复合食品包装袋 · 外观尺寸偏差',
    desc: '四川金象供应的复合包装袋厚度偏差 8.5%，接近标准限值 10%，建议加强抽检频次',
    meta: 'SUP-2024004 · 检测日期 2026-06-20 · 批次 BH-0620-09',
    level: 'info',
    icon: 'i',
    showAction: false
  }
])

const deliveryWarnings = ref([
  {
    title: '湖北宜化 · 交货延迟 5 天',
    desc: '食品级硫酸铵订单 DEL-0620-01，约定交货日期 6/25，实际到货 6/30，延迟 5 个工作日',
    meta: 'SUP-2024001 · 订单 DEL-0620-01 · 影响产线 A3',
    level: 'danger',
    impactRate: 85,
    progressColor: '#f59e0b'
  },
  {
    title: '河北冀衡 · 交货延迟 2 天',
    desc: '食品级氢氧化钠订单 DEL-0622-05，约定 6/24，实际 6/26 到货',
    meta: 'SUP-2024006 · 订单 DEL-0622-05 · 影响产线 B1',
    level: 'warning',
    impactRate: 93,
    progressColor: '#10b981'
  },
  {
    title: '贸联优品 · 即将到期未交货',
    desc: '进口益生菌粉订单 DEL-0628-03，约定交货日期 7/3，当前状态为「已发货未到货」，距截止仅剩 0 天',
    meta: 'SUP-2024008 · 订单 DEL-0628-03 · 物流追踪 LN-20240628',
    level: 'warning',
    impactRate: 90,
    progressColor: '#3b82f6'
  }
])

const recentSupply = ref([
  {
    supplierId: 'SUP-2024001',
    supplierName: '湖北宜化化工集团',
    materialName: '食品级硫酸铵',
    supplyDate: '2026-06-30',
    batch: 'BH-0630-03',
    status: '不合格',
    statusTag: 'danger'
  },
  {
    supplierId: 'SUP-2024006',
    supplierName: '河北冀衡化工',
    materialName: '食品级氢氧化钠',
    supplyDate: '2026-06-26',
    batch: 'BH-0626-07',
    status: '不合格',
    statusTag: 'danger'
  },
  {
    supplierId: 'SUP-2024008',
    supplierName: '贸联优品贸易',
    materialName: '进口益生菌粉',
    supplyDate: '2026-06-22',
    batch: 'BH-0622-12',
    status: '标签不合格',
    statusTag: 'warning'
  },
  {
    supplierId: 'SUP-2024002',
    supplierName: '山东鲁西化工',
    materialName: '食品级葡萄糖',
    supplyDate: '2026-06-28',
    batch: 'BH-0628-05',
    status: '合格',
    statusTag: 'success'
  },
  {
    supplierId: 'SUP-2024004',
    supplierName: '四川金象化工',
    materialName: '复合食品包装袋',
    supplyDate: '2026-06-20',
    batch: 'BH-0620-09',
    status: '临界合格',
    statusTag: ''
  }
])

const complaints = ref([
  {
    materialId: 'MAT-FSA-001',
    materialName: '食品级硫酸铵',
    supplierId: 'SUP-2024001',
    supplierName: '湖北宜化化工集团',
    issue: '菌落总数超标 50%',
    source: '入厂检验',
    sourceTag: 'info',
    report: '检验报告 RPT-0628-03',
    progress: '供应商整改中',
    progressClass: 'processing',
    percentage: 60,
    progressColor: '#6366f1',
    action: '跟进',
    actionType: 'primary'
  },
  {
    materialId: 'MAT-NAO-001',
    materialName: '食品级氢氧化钠',
    supplierId: 'SUP-2024006',
    supplierName: '河北冀衡化工',
    issue: '重金属铅超标 60%',
    source: '入厂检验',
    sourceTag: 'info',
    report: '检验报告 RPT-0626-07',
    progress: '已下发待确认',
    progressClass: 'pending',
    percentage: 30,
    progressColor: '#f59e0b',
    action: '催办',
    actionType: 'danger'
  },
  {
    materialId: 'MAT-PRB-001',
    materialName: '进口益生菌粉',
    supplierId: 'SUP-2024008',
    supplierName: '贸联优品贸易',
    issue: '中文标签信息缺失',
    source: '合规审查',
    sourceTag: 'primary',
    report: '合规审查报告 CRA-0622-12',
    progress: '供应商补正中',
    progressClass: 'processing',
    percentage: 75,
    progressColor: '#6366f1',
    action: '跟进',
    actionType: 'primary'
  },
  {
    materialId: 'MAT-PKG-001',
    materialName: '复合食品包装袋',
    supplierId: 'SUP-2024004',
    supplierName: '四川金象化工',
    issue: '厚度偏差接近临界值',
    source: '过程抽检',
    sourceTag: '',
    report: '抽检记录 SP-0620-09',
    progress: '已加强抽检频次',
    progressClass: 'done',
    percentage: 100,
    progressColor: '#10b981',
    action: '完成',
    actionType: 'success'
  },
  {
    materialId: 'MAT-GLU-001',
    materialName: '食品级葡萄糖',
    supplierId: 'SUP-2024002',
    supplierName: '山东鲁西化工',
    issue: '包装破损率偏高 3.2%',
    source: '入库检验',
    sourceTag: 'info',
    report: '入库记录 WH-0628-05',
    progress: '供应商改进包装',
    progressClass: 'processing',
    percentage: 50,
    progressColor: '#6366f1',
    action: '跟进',
    actionType: 'primary'
  }
])

const expiringCerts = ref([
  {
    supplierName: '湖北宜化化工',
    certName: '食品生产许可证',
    expireDate: '2026-07-15',
    daysLeft: 12,
    daysTag: 'danger',
    action: '催办续期',
    actionType: 'danger'
  },
  {
    supplierName: '山东鲁西化工',
    certName: 'ISO 22000 认证',
    expireDate: '2026-07-28',
    daysLeft: 25,
    daysTag: 'warning',
    action: '提醒续期',
    actionType: 'warning'
  },
  {
    supplierName: '河北冀衡化工',
    certName: '危化品经营许可证',
    expireDate: '2026-08-05',
    daysLeft: 33,
    daysTag: 'warning',
    action: '提醒续期',
    actionType: 'warning'
  },
  {
    supplierName: '四川金象化工',
    certName: 'HACCP 认证',
    expireDate: '2026-08-20',
    daysLeft: 48,
    daysTag: '',
    action: '关注',
    actionType: 'primary'
  },
  {
    supplierName: '贸联优品贸易',
    certName: '进口食品注册证',
    expireDate: '2026-08-31',
    daysLeft: 59,
    daysTag: '',
    action: '关注',
    actionType: 'primary'
  }
])

const corrections = ref([
  {
    title: '湖北宜化化工 · 菌落超标整改',
    desc: '整改要求：优化生产工艺，加强菌落控制措施，提交整改方案',
    meta: '限期 7/15 · 已提交初步方案 · 等待现场验证',
    level: 'danger',
    progress: 60,
    progressColor: '#6366f1',
    action: '查看方案'
  },
  {
    title: '河北冀衡化工 · 重金属超标整改',
    desc: '整改要求：提供原料来源重金属分析报告，调整原料配比，提交第三方检测报告',
    meta: '限期 7/10 · 未提交方案 · 需催办',
    level: 'danger',
    progress: 30,
    progressColor: '#f59e0b',
    action: '催办'
  },
  {
    title: '贸联优品 · 标签合规补正',
    desc: '补正要求：重新制作合规中文标签，含生产日期和保质期标注',
    meta: '限期 7/5 · 已提交新版标签 · 等待复核',
    level: 'warning',
    progress: 75,
    progressColor: '#10b981',
    action: '复核标签'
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
  margin-top: 6px;
}

.kpi-strip {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 24px;
}

.row-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.warn-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.warn-card {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 16px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
  position: relative;
}

.warn-card::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  border-radius: 2px 0 0 2px;
}

.warn-card.level-danger::before {
  background: var(--el-color-danger);
}

.warn-card.level-warning::before {
  background: var(--el-color-warning);
}

.warn-card.level-info::before {
  background: var(--el-color-info);
}

.warn-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  font-size: 16px;
  font-weight: 700;
  flex-shrink: 0;
}

.warn-icon.danger {
  background: var(--el-color-danger-light-9);
  color: var(--el-color-danger);
}

.warn-icon.warning {
  background: var(--el-color-warning-light-9);
  color: var(--el-color-warning);
}

.warn-icon.info {
  background: var(--el-color-info-light-9);
  color: var(--el-color-info);
}

.warn-content {
  flex: 1;
}

.warn-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  line-height: 1.4;
}

.warn-desc {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-top: 4px;
  line-height: 1.5;
}

.warn-meta {
  font-size: 11px;
  color: var(--el-text-color-placeholder);
  margin-top: 6px;
  font-family: 'JetBrains Mono', monospace;
}

.warn-action {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.progress-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
}

.progress-label {
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.progress-val {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.delivery-stat {
  text-align: center;
  padding: 14px 0;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  border-top: 1px solid var(--el-border-color-lighter);
  margin-top: 12px;
}

.stat-val {
  font-family: 'JetBrains Mono', monospace;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.stat-target {
  font-family: 'JetBrains Mono', monospace;
  font-weight: 600;
  color: var(--el-text-color-secondary);
}

.complaint-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
}

.complaint-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.complaint-status.processing {
  color: var(--el-color-primary);
}

.complaint-dot.processing {
  background: var(--el-color-primary);
}

.complaint-status.pending {
  color: var(--el-color-warning);
}

.complaint-dot.pending {
  background: var(--el-color-warning);
}

.complaint-status.done {
  color: var(--el-color-success);
}

.complaint-dot.done {
  background: var(--el-color-success);
}

.correction-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.color-secondary {
  color: var(--el-text-color-secondary);
}

.text-11px {
  font-size: 11px;
}

.mt-3px {
  margin-top: 3px;
}

.mt-6px {
  margin-top: 6px;
}
</style>
