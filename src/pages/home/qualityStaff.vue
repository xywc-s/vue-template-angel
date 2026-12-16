<template>
  <div class="workbench-page">
    <!-- 页面头部 -->
    <div class="page-head">
      <div>
        <h1 class="page-title">
          质量·业务人员
          <em>工作台</em>
        </h1>
        <p class="page-sub">个人负责供应商与物料的日常质量监控</p>
      </div>
      <div class="flex gap-8px">
        <Btn preset="primary">＋ 发起审核</Btn>
      </div>
    </div>

    <!-- KPI 指标 -->
    <div class="kpi-strip">
      <KpiCard label="个人负责供应商" :value="6" unit="家" trend="● 全部在供" />
      <KpiCard label="个人负责物料" :value="5" unit="个" trend="● 1 项预警" />
      <KpiCard label="资质临期数量" :value="3" unit="份" trend="▼ 30 天内到期" trend-class="down" />
      <KpiCard
        label="当月原料合格率"
        :value="99.8"
        unit="%"
        trend="▲ 0.3% 环比上升"
        :highlight="true"
      />
    </div>

    <!-- 资质临期清单 + 供应商审核任务 -->
    <div class="row-2">
      <DataCard title="资质临期清单">
        <template #extra>
          <span class="text-12px color-secondary">需 30 天内处理</span>
        </template>
        <el-table :data="qualificationList" stripe>
          <el-table-column prop="supplierName" label="供应商" min-width="200" />
          <el-table-column prop="materialName" label="物料" min-width="120" />
          <el-table-column prop="certName" label="资质名称" min-width="140" />
          <el-table-column label="临期天数" width="120">
            <template #default="{ row }">
              <el-tag :type="row.daysLeft < 30 ? 'danger' : 'warning'" size="small">
                {{ row.daysLeft }} 天
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150">
            <template #default>
              <el-button text type="primary" size="small">提醒</el-button>
              <el-button text type="success" size="small">更新</el-button>
            </template>
          </el-table-column>
        </el-table>
      </DataCard>

      <DataCard title="供应商审核任务">
        <template #extra>
          <span class="text-12px color-secondary">5 项待办</span>
        </template>
        <el-table :data="auditTasks" stripe>
          <el-table-column prop="taskName" label="任务名称" min-width="160" />
          <el-table-column label="类型" width="110">
            <template #default="{ row }">
              <el-tag :type="row.typeTag" size="small">{{ row.type }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="startDate" label="开始时间" width="120" />
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.statusTag" size="small">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default>
              <el-button text type="primary" size="small">处理</el-button>
            </template>
          </el-table-column>
        </el-table>
      </DataCard>
    </div>

    <!-- 绩效管控 -->
    <DataCard title="绩效管控" class="mb-20px">
      <template #extra>
        <span class="text-12px color-secondary">按绩效等级分布</span>
      </template>
      <div class="perf-summary">
        <div class="ps-cell">
          <div class="num excellent">2</div>
          <div class="lbl">优秀</div>
        </div>
        <div class="ps-cell">
          <div class="num good">3</div>
          <div class="lbl">良好</div>
        </div>
        <div class="ps-cell">
          <div class="num pass">1</div>
          <div class="lbl">合格</div>
        </div>
        <div class="ps-cell">
          <div class="num fail">0</div>
          <div class="lbl">不合格</div>
        </div>
      </div>
      <div class="ps-cta">
        <Btn preset="primary">发起供应商评价</Btn>
      </div>
    </DataCard>

    <!-- 近期供应商动态 + 最新工作动态 -->
    <div class="row-2">
      <DataCard title="近期供应商动态">
        <template #extra>
          <span class="text-12px color-secondary">最近 7 天</span>
        </template>
        <el-table :data="recentSupply" stripe>
          <el-table-column prop="supplierName" label="供应商" min-width="140" />
          <el-table-column prop="materialName" label="最近供货" min-width="120" />
          <el-table-column prop="supplyDate" label="供货日期" width="120" />
          <el-table-column label="合格状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.statusTag" size="small">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button text :type="row.status === '不合格' ? 'danger' : 'primary'" size="small">
                {{ row.status === '不合格' ? '查看原因' : '查看' }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </DataCard>

      <DataCard title="最新工作动态">
        <template #extra>
          <span class="text-12px color-secondary">实时</span>
        </template>
        <div class="activity-list">
          <div v-for="(item, idx) in activities" :key="idx" class="activity-item">
            <span class="activity-dot" :class="item.dotClass" />
            <div class="activity-body">
              <div class="activity-title" v-html="item.title" />
              <div class="activity-time">{{ item.time }}</div>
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
  name: 'home-quality-staff',
  meta: {
    title: '质量业务',
    sync: true,
    order: 2,
    icon: 'uno-ep-document-checked'
  }
})

const qualificationList = ref([
  {
    supplierName: '湖北宜化化工股份有限公司',
    materialName: '食品级硫酸铵',
    certName: '食品生产许可证',
    daysLeft: 45
  },
  {
    supplierName: '江苏索普化工股份有限公司',
    materialName: '食品级葡萄糖',
    certName: '第三方检测报告',
    daysLeft: 57
  },
  {
    supplierName: '贸联优品有限公司',
    materialName: '进口益生菌粉',
    certName: '进口检验检疫证书',
    daysLeft: 15
  }
])

const auditTasks = ref([
  {
    taskName: '湖北宜化半年现场审核',
    type: '周期审核',
    typeTag: 'primary',
    startDate: '2026-05-10',
    status: '待开展',
    statusTag: 'success'
  },
  {
    taskName: 'OEM 食品科技飞行检查',
    type: '飞行检查',
    typeTag: 'primary',
    startDate: '2026-05-15',
    status: '待开展',
    statusTag: 'success'
  },
  {
    taskName: '河北冀衡整改复查',
    type: '整改复查',
    typeTag: 'warning',
    startDate: '2026-04-30',
    status: '已完成',
    statusTag: ''
  },
  {
    taskName: '江苏索普立案审核',
    type: '立案审核',
    typeTag: 'danger',
    startDate: '2026-03-15',
    status: '登记中',
    statusTag: 'warning'
  },
  {
    taskName: '山东鲁西质量年审',
    type: '年度审核',
    typeTag: 'primary',
    startDate: '2026-04-12',
    status: '已完成',
    statusTag: 'success'
  }
])

const recentSupply = ref([
  {
    supplierName: '湖北宜化',
    materialName: '食品级硫酸铵',
    supplyDate: '2026-05-08',
    status: '合格',
    statusTag: 'success'
  },
  {
    supplierName: '江苏索普',
    materialName: '食品级葡萄糖',
    supplyDate: '2026-05-02',
    status: '不合格',
    statusTag: 'danger'
  },
  {
    supplierName: 'OEM 食品科技',
    materialName: '酵母抽提物',
    supplyDate: '2026-05-08',
    status: '合格',
    statusTag: 'success'
  },
  {
    supplierName: '山东鲁西',
    materialName: '食品级葡萄糖',
    supplyDate: '2026-05-07',
    status: '合格',
    statusTag: 'success'
  }
])

const activities = ref([
  {
    title: '<b>湖北宜化</b>完成 2026 Q1 质量报告提交',
    time: '2026-05-08 16:32',
    dotClass: 'success'
  },
  {
    title: '<b>江苏索普</b> 食品级葡萄糖不合格报告已发起',
    time: '2026-05-07 11:15',
    dotClass: 'warning'
  },
  {
    title: '<b>OEM 食品科技</b>完成年度质量审核',
    time: '2026-05-06 14:48',
    dotClass: 'success'
  },
  {
    title: '<b>河北冀衡</b> 整改通知已下发',
    time: '2026-05-05 09:20',
    dotClass: 'danger'
  },
  {
    title: '<b>山东鲁西</b>资质更新完成',
    time: '2026-05-04 17:30',
    dotClass: ''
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

.perf-summary {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0;
  padding: 8px 0;
}

.ps-cell {
  text-align: center;
  padding: 8px 12px;
  border-right: 1px solid var(--el-border-color-lighter);
}

.ps-cell:last-child {
  border-right: none;
}

.ps-cell .num {
  font-family: 'Noto Serif SC', serif;
  font-size: 32px;
  font-weight: 700;
  line-height: 1;
}

.ps-cell .lbl {
  font-size: 11px;
  color: var(--el-text-color-secondary);
  margin-top: 6px;
  letter-spacing: 0.04em;
}

.ps-cell .num.excellent {
  color: var(--el-color-success);
}

.ps-cell .num.good {
  color: var(--el-color-info);
}

.ps-cell .num.pass {
  color: var(--el-color-warning);
}

.ps-cell .num.fail {
  color: var(--el-color-danger);
}

.ps-cta {
  margin-top: 16px;
}

.activity-list {
  display: flex;
  flex-direction: column;
}

.activity-item {
  display: flex;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--el-color-primary);
  margin-top: 6px;
  flex-shrink: 0;
}

.activity-dot.success {
  background: var(--el-color-success);
}

.activity-dot.warning {
  background: var(--el-color-warning);
}

.activity-dot.danger {
  background: var(--el-color-danger);
}

.activity-body {
  flex: 1;
}

.activity-title {
  font-size: 13px;
  color: var(--el-text-color-regular);
  font-weight: 500;
  line-height: 1.4;
}

.activity-title :deep(b) {
  color: var(--el-text-color-primary);
  font-weight: 600;
}

.activity-time {
  font-size: 11px;
  color: var(--el-text-color-secondary);
  margin-top: 3px;
  font-family: 'JetBrains Mono', monospace;
}

.color-secondary {
  color: var(--el-text-color-secondary);
}
</style>
