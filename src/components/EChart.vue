<template>
  <div ref="containerRef" v-loading="loading" class="echart-wrapper" :style="wrapperStyle">
    <el-empty
      v-if="showEmpty"
      class="echart-empty"
      :image-size="80"
      :description="emptyText"
    />
    <div v-show="!showEmpty" ref="chartRef" class="echart-inner"></div>
  </div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts'
import type { CSSProperties, PropType } from 'vue'
import type { EChartsOption, EChartsType, SetOptionOpts } from 'echarts'

defineOptions({ name: 'EChart', inheritAttrs: false })

const props = defineProps({
  option: {
    type: Object as PropType<EChartsOption>,
    default: () => ({})
  },
  loading: {
    type: Boolean,
    default: false
  },
  theme: {
    type: [String, Object] as PropType<string | Record<string, any>>,
    default: ''
  },
  autoResize: {
    type: Boolean,
    default: true
  },
  notMerge: {
    type: Boolean,
    default: true
  },
  lazyUpdate: {
    type: Boolean,
    default: false
  },
  height: {
    type: [String, Number],
    default: '100%'
  },
  width: {
    type: [String, Number],
    default: '100%'
  },
  emptyText: {
    type: String,
    default: '暂无数据'
  },
  isEmpty: {
    type: Function as PropType<(option: EChartsOption) => boolean>,
    default: null
  }
})

const emit = defineEmits<{
  ready: [instance: EChartsType]
}>()

const containerRef = ref<HTMLDivElement>()
const chartRef = ref<HTMLDivElement>()
let chartInstance: EChartsType | null = null

const toSize = (v: string | number) => (typeof v === 'number' ? `${v}px` : v)
const wrapperStyle = computed<CSSProperties>(() => ({
  width: toSize(props.width),
  height: toSize(props.height)
}))

const defaultIsEmpty = (option: EChartsOption) => {
  const series = option?.series
  if (!series) return true
  const list = Array.isArray(series) ? series : [series]
  if (!list.length) return true
  return list.every((s: any) => {
    const data = s?.data
    return !data || (Array.isArray(data) && data.length === 0)
  })
}

const showEmpty = computed(() => {
  if (props.loading) return false
  const checker = props.isEmpty || defaultIsEmpty
  return checker(props.option)
})

const initChart = () => {
  if (!chartRef.value || chartInstance) return
  chartInstance = echarts.init(chartRef.value, props.theme || undefined)
  setOption(props.option)
  emit('ready', chartInstance)
}

const setOption = (option: EChartsOption, opts?: SetOptionOpts) => {
  if (!chartInstance || !option) return
  chartInstance.setOption(option, {
    notMerge: props.notMerge,
    lazyUpdate: props.lazyUpdate,
    ...opts
  })
}

const resize = useDebounceFn(() => {
  chartInstance?.resize()
}, 100)

const disposeChart = () => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
}

watch(
  () => props.option,
  (val) => {
    if (!chartInstance) {
      nextTick(initChart)
      return
    }
    if (showEmpty.value) return
    setOption(val)
  },
  { deep: false }
)

watch(showEmpty, (empty) => {
  if (!empty) {
    nextTick(() => {
      if (!chartInstance) {
        initChart()
      } else {
        chartInstance.resize()
        setOption(props.option)
      }
    })
  }
})

onMounted(() => {
  nextTick(initChart)
  if (props.autoResize && containerRef.value) {
    useResizeObserver(containerRef, resize)
  }
})

onBeforeUnmount(() => {
  disposeChart()
})

onActivated(() => {
  chartInstance?.resize()
})

onDeactivated(() => {
  disposeChart()
})

defineExpose({
  getInstance: () => chartInstance,
  resize: () => chartInstance?.resize(),
  setOption
})
</script>

<style lang="scss" scoped>
.echart-wrapper {
  position: relative;
  overflow: hidden;
}
.echart-inner {
  width: 100%;
  height: 100%;
}
.echart-empty {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
