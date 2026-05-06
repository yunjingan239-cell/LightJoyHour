<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch, nextTick } from 'vue'
import Loading from '@/components/Loading.vue'
import * as echarts from 'echarts'

// 定义数据类型
interface ChartDataItem {
  date: string
  value: number
}

// 接收父组件传递的数据
const props = defineProps<{
  chartData?: any
}>()

let chart: echarts.ECharts | null = null
const chartRef = ref<HTMLElement | null>(null)
const activePeriod = ref('day') // 'day' 或 'week'
const isSwitching = ref(false)
const loading = ref(true)
let isUnmounted = false

// 默认数据（作为fallback）
const defaultDayData = [
  { date: '04-12', value: 320 },
  { date: '04-13', value: 300 },
  { date: '04-14', value: 310 },
  { date: '04-15', value: 330 },
  { date: '04-16', value: 380 },
  { date: '04-17', value: 390 },
  { date: '04-18', value: 420 }
]

const defaultWeekData = [
  { date: '第1周', value: 2100 },
  { date: '第2周', value: 2300 },
  { date: '第3周', value: 2500 },
  { date: '第4周', value: 2800 },
  { date: '第5周', value: 3000 },
  { date: '第6周', value: 3200 },
  { date: '第7周', value: 3500 },
  { date: '第8周', value: 3800 }
]

// 从API数据转换的日数据
const apiDayData = computed(() => {
  if (!props.chartData?.dayMode) return []
  return props.chartData.dayMode.xAxis.map((date: string, index: number) => ({
    date,
    value: props.chartData.dayMode.data[index] || 0
  }))
})

// 从API数据转换的周数据
const apiWeekData = computed(() => {
  if (!props.chartData?.weekMode) return []
  return props.chartData.weekMode.xAxis.map((date: string, index: number) => ({
    date,
    value: props.chartData.weekMode.data[index] || 0
  }))
})

// 日数据
const dayData = computed(() => {
  return apiDayData.value.length > 0 ? apiDayData.value : defaultDayData
})

// 周数据
const weekData = computed(() => {
  return apiWeekData.value.length > 0 ? apiWeekData.value : defaultWeekData
})

// 当前数据
const currentData = computed(() => {
  return activePeriod.value === 'day' ? dayData.value : weekData.value
})

// 图表标题
const chartTitle = computed(() => {
  return activePeriod.value === 'day' ? '近7天用户活跃趋势' : '近4周用户活跃趋势'
})

// 图表副标题
const chartSubtitle = computed(() => {
  return activePeriod.value === 'day' ? '近 7 天用户活跃趋势（4.12-4.18）' : '近 4 周用户活跃趋势'
})

const initChart = () => {
  if (chartRef.value) {
    chartRef.value.style.width = '100%'
    chartRef.value.style.height = '200px'
    chart = echarts.init(chartRef.value)
    updateChartOption(true)
    loading.value = false
  }
}

// 更新图表配置（支持动画过渡）
const updateChartOption = (isInit = false) => {
  if (!chart) return

  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: function (params: any) {
        return params[0].name + '：' + params[0].value + ' 人'
      }
    },
    grid: {
      left: '5%',
      right: '5%',
      bottom: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: currentData.value.map((item: ChartDataItem) => item.date),
      axisLine: {
        lineStyle: {
          color: '#f0f0f0'
        }
      },
      axisLabel: {
        color: '#999',
        fontSize: 10
      }
    },
    yAxis: {
      type: 'value',
      axisLine: {
        show: false
      },
      axisLabel: {
        color: '#999',
        fontSize: 10
      },
      splitLine: {
        lineStyle: {
          color: '#f0f0f0'
        }
      }
    },
    series: [
      {
        name: '活跃用户',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: function (val: any, params: any) {
          return params.dataIndex === currentData.value.length - 1 ? 8 : 6;
        },
        lineStyle: {
          color: '#928DA8',
          width: 2
        },
        itemStyle: {
          color: '#928DA8'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: 'rgba(146, 141, 168, 0.3)'
            },
            {
              offset: 1,
              color: 'rgba(146, 141, 168, 0.05)'
            }
          ])
        },
        // 动画配置
        animationDuration: isInit ? 1000 : 800,
        animationEasing: 'cubicOut',
        animationDelay: function (idx: number) {
          return isInit ? idx * 80 : idx * 60;
        },
        animationDelayUpdate: function (idx: number) {
          return idx * 60;
        },
        data: currentData.value.map((item: ChartDataItem) => item.value)
      }
    ]
  }

  chart.setOption(option, { notMerge: !isInit, lazyUpdate: false })
}

// 切换时间周期
const switchPeriod = (period: 'day' | 'week') => {
  if (activePeriod.value === period || isSwitching.value) return

  isSwitching.value = true
  activePeriod.value = period

  if (chart && chartRef.value) {
    chartRef.value.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
    chartRef.value.style.transform = 'scale(0.9)'
    chartRef.value.style.opacity = '0.3'
    chartRef.value.style.borderRadius = '15px'

    setTimeout(() => {
      if (chart) {
        const emptyData = currentData.value.map(() => 0)
        const xData = currentData.value.map((item: ChartDataItem) => item.date)

        chart.setOption({
          xAxis: {
            data: xData
          },
          series: [{
            data: emptyData,
            animationDuration: 0,
            animationEasing: 'cubicOut'
          }]
        }, { notMerge: false, lazyUpdate: false })

        setTimeout(() => {
          const realData = currentData.value.map((item: ChartDataItem) => item.value)
          chart!.setOption({
            series: [{
              data: realData,
              animationDuration: 800,
              animationEasing: 'cubicOut',
              animationDelay: function (idx: number) {
                return idx * 60;
              }
            }]
          }, { notMerge: false, lazyUpdate: false })

          chartRef.value!.style.transform = 'scale(1)'
          chartRef.value!.style.opacity = '1'
          chartRef.value!.style.borderRadius = '10px'

          setTimeout(() => {
            isSwitching.value = false
          }, 800)
        }, 100)
      }
    }, 400)
  } else {
    updateChartOption(false)
    isSwitching.value = false
  }
}

const handleResize = () => {
  if (!isUnmounted) {
    chart?.resize()
  }
}

// 监听数据变化，更新图表
watch(() => props.chartData, () => {
  if (chart && !isUnmounted) {
    nextTick(() => {
      updateChartOption(false)
    })
  }
}, { deep: true })

onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  isUnmounted = true
  window.removeEventListener('resize', handleResize)
  chart?.dispose()
})

</script>

<template>
  <div class="chart-container">
    <div class="chart-header">
      <div class="chart-title">
        <h3>{{ chartTitle }}</h3>
        <p class="chart-subtitle">{{ chartSubtitle }}</p>
      </div>
      <div class="chart-actions">
        <span :class="{ active: activePeriod === 'week' }" @click="switchPeriod('week')">周</span>
        <span :class="{ active: activePeriod === 'day' }" @click="switchPeriod('day')">日</span>
      </div>
    </div>
    <div ref="chartRef" class="chart-placeholder">
      <Loading v-if="loading" :fullscreen="false" />
    </div>
  </div>
</template>

<style scoped>
.chart-container {
  background: #ffffff;
  border-radius: 10px;
  padding: 12px 16px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
  margin-top: 0;
  position: relative;
  z-index: 1;
  height: 250px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.chart-title h3 {
  margin: 0 0 2px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.chart-subtitle {
  margin: 0;
  font-size: 12px;
  color: #999;
}

.chart-actions {
  display: flex;
  gap: 16px;
  font-size: 14px;
  color: #999;
}

.chart-actions span {
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  user-select: none;
}

.chart-actions span::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(146, 141, 168, 0.1), transparent);
  transition: left 0.6s ease-in-out;
}

.chart-actions span:hover::before {
  left: 100%;
}

.chart-actions span.active {
  color: #928DA8;
  background: rgba(146, 141, 168, 0.1);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(146, 141, 168, 0.25);
}

.chart-actions span:active:not(.active) {
  transform: scale(0.95);
  background: rgba(146, 141, 168, 0.05);
}

.chart-placeholder {
  width: 100%;
  height: 240px;
  position: relative;
  box-sizing: border-box;
  margin: -25px 0;
}
.chart-placeholder canvas {
  width: 330px !important;
  height: 240px !important;
  margin: -25px 0 !important; 
}
</style>