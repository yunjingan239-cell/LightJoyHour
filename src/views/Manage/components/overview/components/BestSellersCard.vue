<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Loading from '@/components/Loading.vue'
import { getMenuData } from '@/api/move/menu'

interface BestSeller {
  rank: number
  name: string
  image: string
  sales: number
  growth: number
}

const bestSellers = ref<BestSeller[]>([])
const loading = ref(true)

const getRankStyle = (rank: number) => {
  const styles = [
    { background: '#B88B8D', color: '#fff' }, // 第一名：暖豆沙粉
    { background: '#A3CDBB', color: '#fff' }, // 第二名：莫兰迪绿
    { background: '#928DA8', color: '#fff' }  // 第三名：冷烟紫
  ]
  return styles[rank - 1] || { background: '#e0e0e0', color: '#666' }
}

// 从 API 获取数据并模拟爆品排行
onMounted(async () => {
  try {
    const response = await getMenuData()
    if (response.code === 200 && response.data.menus) {
      // 模拟销量和增长率数据
      const menuData = response.data.menus.map((menu: any, index: number) => ({
        rank: index + 1,
        name: menu.menuName,
        image: menu.image || `https://picsum.photos/100/100?random=${index + 1}`,
        sales: Math.floor(Math.random() * 200) + 50,
        growth: Math.floor(Math.random() * 20) - 5
      }))
      
      // 按销量排序
      menuData.sort((a: BestSeller, b: BestSeller) => b.sales - a.sales)
      
      // 更新排名
      menuData.forEach((item: BestSeller, index: number) => {
        item.rank = index + 1
      })
      
      // 只取前3名
      bestSellers.value = menuData.slice(0, 3)
    }
  } catch (error) {
    console.error('获取菜单数据失败:', error)
    // 失败时使用默认数据
    bestSellers.value = [
      {
        rank: 1,
        name: '鲜虾牛油果波奇碗',
        image: 'https://picsum.photos/100/100?random=1',
        sales: 128,
        growth: 12
      },
      {
        rank: 2,
        name: '慢烤低脂鸡胸肉沙拉',
        image: 'https://picsum.photos/100/100?random=2',
        sales: 94,
        growth: 8
      },
      {
        rank: 3,
        name: '羽衣甘蓝青汁',
        image: 'https://picsum.photos/100/100?random=3',
        sales: 76,
        growth: -2
      }
    ]
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="best-sellers-card">
    <div class="card-header">
      <div class="title">
        <span class="title-icon"></span>
        <span class="title-text">爆品排行</span>
      </div>
      <div class="subtitle">本周数据</div>
    </div>

    <div class="sellers-list">
      <Loading v-if="loading" :fullscreen="false" />
      <div v-else v-for="item in bestSellers" :key="item.rank" class="seller-item">
        <div class="rank-badge" :style="getRankStyle(item.rank)">
          {{ item.rank }}
        </div>
        <img :src="item.image" :alt="item.name" class="seller-image" />
        <div class="seller-info">
          <div class="seller-name">{{ item.name }}</div>
          <div class="seller-sales">累计销量 {{ item.sales }} 份</div>
        </div>
        <div class="seller-growth" :class="{ 'positive': item.growth > 0, 'negative': item.growth < 0 }">
          {{ item.growth > 0 ? '+' : '' }}{{ item.growth }}%
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.best-sellers-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  position: relative;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.title {
  display: flex;
  align-items: center;
  gap: 6px;
}

.title-icon {
  width: 6px;
  height: 20px;
  background: #928DA8;
  border-radius: 10px;
  display: inline-block;
}

.title-text {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.subtitle {
  font-size: 12px;
  color: #999;
}

.sellers-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  position: relative;
  min-height: 150px;
}

.seller-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
}

.rank-badge {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;
}

.seller-image {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
}

.seller-info {
  flex: 1;
  min-width: 0;
}

.seller-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.seller-sales {
  font-size: 12px;
  color: #999;
}

.seller-growth {
  font-size: 14px;
  font-weight: 600;
  margin-right: 4px;
}

.seller-growth.positive {
  color: #00b578;
}

.seller-growth.negative {
  color: #ff4d4f;
}
</style>