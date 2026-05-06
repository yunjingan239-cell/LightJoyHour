<script setup lang="ts">
import { ref, onMounted } from 'vue'
import StatsContainer from './components/StatsContainer.vue'
import ChartContainer from './components/ChartContainer.vue'
import BestSellersCard from './components/BestSellersCard.vue'
import Loading from '@/components/Loading.vue'
import { getDashboardData, type DashboardResponse } from '@/api/admin/dashboard'

// 定义统计数据类型
interface StatItem {
  title: string
  value: string
  icon: string
}

const stats = ref<StatItem[]>([])
const chartData = ref<any>(null)
const loading = ref(true)

// 获取数据总览
const fetchDashboardData = async () => {
  try {
    const response = await getDashboardData()
    
    // 处理Mock接口返回的数据结构
    if (response && response.data) {
      const { overview, activeTrend } = response.data
      
      // 转换统计数据格式，添加验证防止 undefined
      stats.value = [
        { 
          title: '总用户数', 
          value: (overview.totalUsers ?? 0).toLocaleString(), 
          icon: 'UserFilled' 
        },
        { 
          title: '今日活跃用户', 
          value: (overview.todayActiveUsers ?? 0).toLocaleString(), 
          icon: 'View' 
        },
        { 
          title: '今日订单量', 
          value: (overview.todayOrders ?? 0).toLocaleString(), 
          icon: 'Document' 
        },
        { 
          title: '今日销售额', 
          value: `¥${(overview.todaySales ?? 0).toLocaleString()}`, 
          icon: 'Money' 
        }
      ]
      
      // 设置图表数据
      chartData.value = activeTrend
    } else {
      // 使用原有模拟数据作为fallback
      stats.value = [
        { title: '总用户数', value: '12,345', icon: 'UserFilled' },
        { title: '今日活跃用户', value: '456', icon: 'View' },
        { title: '今日订单量', value: '5,678', icon: 'Document' },
        { title: '今日销售额', value: '¥3,456', icon: 'Money' }
      ]
    }
  } catch (error) {
    // 使用模拟数据作为fallback
    stats.value = [
      { title: '总用户数', value: '12,345', icon: 'UserFilled' },
      { title: '今日活跃用户', value: '456', icon: 'View' },
      { title: '今日订单量', value: '5,678', icon: 'Document' },
      { title: '今日销售额', value: '¥3,456', icon: 'Money' }
    ]
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchDashboardData()
})

</script>

<template>
  <div class="overview">
    <!-- 数据内容区域 -->
    <div class="content-area" style="position: relative;">
      <!-- 加载状态 -->
      <Loading v-if="loading" :fullscreen="false" mode="overlay" />
      
      <!-- 数据内容 -->
      <template v-if="!loading">
        <StatsContainer :stats="stats" />
        <ChartContainer :chart-data="chartData" />
        <BestSellersCard />
      </template>
    </div>
  </div>
</template>

<style scoped>
.overview {
  display: flex;
  flex-direction: column;
  gap: 16px;
  background-color: #F4F9F7;
  padding: 16px 16px;
  margin-top: -25px;
  position: relative;
}

.content-area {
  display: flex;
  flex-direction: column;
  gap: 16px;
  position: relative;
  min-height: 400px; /* 确保有足够的高度显示加载效果 */
}
</style>