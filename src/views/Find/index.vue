<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElInput, ElIcon, ElEmpty, ElButton } from 'element-plus'
import { Search, Minus, Plus } from '@element-plus/icons-vue'
import type { Dish } from '@/types'

type SearchDish = Dish & { categoryName?: string }
import { getMenuData } from '@/api/move/menu'
import ShoppingCart from '@/views/Home/components/ShoppingCart.vue'
import Loading from '@/components/Loading.vue'
import LazyImage from '@/components/LazyImage.vue'
import BackIcon from '@/components/BackIcon.vue'
import DishDetail from '@/views/Home/components/DishDetail.vue'
import { useCartStore } from '@/stores/cart'

// 热门搜索标签
const hotSearches = ['牛肉面', '葱油拌面', '酸梅汤', '南瓜饼', '皮蛋瘦肉粥']

const router = useRouter()
const cartStore = useCartStore()

// 搜索关键词
const searchKeyword = ref('')

// 菜品数据
const dishes = ref<SearchDish[]>([])

// 加载状态
const loading = ref(true)

// 菜品详情状态
const showDetail = ref(false)
const selectedDish = ref<Dish | null>(null)

// 获取菜单数据
const fetchMenuData = async () => {
  try {
    loading.value = true
    const res = await getMenuData()
    if (res.code === 200 && res.data && res.data.menus) {
      const menuList = res.data.menus

      // 映射菜品数据
      dishes.value = menuList.map(item => {
        const commentList = item.comments ? item.comments.map((comment, index) => ({
          id: index + 1,
          userName: comment.userName,
          avatar: comment.avatar,
          rating: comment.rating,
          content: comment.content
        })) : []
        
        return {
          id: item.id,
          categoryId: item.category || 'other',
          categoryName: item.category,
          name: item.menuName,
          desc: item.status === 'outOfStock' ? '售罄' : '',
          price: item.price,
          image: item.image || '',
          tags: item.tags,
          salesVolume: item.monthSales ? `月售 ${item.monthSales}+份` : '月售 0份',
          nutrition: item.nutrition ? {
            calories: `${item.nutrition.calories}kcal`,
            protein: `${item.nutrition.protein}g`,
            fat: `${item.nutrition.fat}g`,
            carbs: `${item.nutrition.carbohydrate}g`
          } : undefined,
          reviews: commentList.length > 0 ? {
            total: commentList.length,
            list: commentList
          } : undefined
        }
      })
    }
  } catch (error) {
    console.error('Failed to fetch menu data:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchMenuData()
  cartStore.initialize()
})

// 搜索结果
const searchResults = computed(() => {
  if (!searchKeyword.value.trim()) {
    return []
  }

  const keyword = searchKeyword.value.toLowerCase().trim()
  return dishes.value.filter(dish =>
    dish.name.toLowerCase().includes(keyword) ||
    dish.desc.toLowerCase().includes(keyword)
  )
})

// 返回首页
const goBack = () => {
  router.back()
}

// 增加数量
const inc = (dishId: number) => {
  cartStore.increaseQuantity(dishId)
}

// 减少数量
const dec = (dishId: number) => {
  cartStore.decreaseQuantity(dishId)
}

// 计算购物车是否有商品
const hasItemsInCart = computed(() => {
  return cartStore.totalCount > 0
})

// 更新购物车数量
const updateQuantity = (dishId: number, quantity: number) => {
  cartStore.updateQuantity(dishId, quantity)
}

// 跳转到购物车
const goCart = () => {
  router.push('/checkout')
}

// 打开菜品详情
const openDishDetail = (dish: Dish) => {
  selectedDish.value = dish
  showDetail.value = true
}

// 关闭菜品详情
const closeDishDetail = () => {
  showDetail.value = false
  selectedDish.value = null
}

// 从详情页添加到购物车
const handleAddToCartFromDetail = (dish: { id: number }) => {
  cartStore.increaseQuantity(dish.id)
}

// 切换收藏状态
const handleToggleFavorite = (dish: { id: number }) => {
  // 收藏功能实现
}

// 格式化价格
const formatMoney = (v: number) => `¥${v.toFixed(0)}`
</script>

<template>
  <div class="search-page">
    <!-- 全局加载组件 -->
    <Loading :visible="loading" />

    <div class="search-shell">
      <!-- 搜索头部 -->
      <div class="search-header">
        <div class="back-btn" @click="goBack">
          <BackIcon />
        </div>
        <div class="search-bar">
          <ElIcon class="search-icon">
            <Search />
          </ElIcon>
          <input v-model="searchKeyword" placeholder="想要吃点什么？" class="search-input-field" autofocus />
        </div>
      </div>

      <!-- 热门搜索：用 v-show 立即收起，避免 Transition 离场时仍占位或叠在结果上 -->
      <div v-show="!loading && !searchKeyword.trim()" class="hot-search-section">
        <div class="hot-search-title">热门搜索</div>
        <div class="hot-search-tags">
          <span 
            v-for="(tag, index) in hotSearches" 
            :key="tag" 
            class="hot-tag"
            :style="{ animationDelay: index * 0.08 + 's' }"
            @click="searchKeyword = tag"
          >
            {{ tag }}
          </span>
        </div>
      </div>

      <!-- 搜索结果 -->
      <div class="search-content">
        <div v-if="searchKeyword.trim() && searchResults.length === 0" class="no-results">
          <ElEmpty description="没有找到相关菜品" />
        </div>

        <div v-else-if="searchResults.length > 0" class="results-list">
          <div class="results-title">找到 {{ searchResults.length }} 个相关菜品</div>

          <div class="dish-list">
            <div v-for="(dish, index) in searchResults" :key="dish.id" class="dish-item" :style="{ animationDelay: index * 0.05 + 's' }" @click="openDishDetail(dish)">
              <div class="dish-image-wrapper">
                <LazyImage 
                  :src="dish.image" 
                  :alt="dish.name" 
                  class="dish-image" 
                  width="80px" 
                  height="80px"
                />
                <div class="dish-image-overlay"></div>
              </div>

              <div class="dish-details">
                <div class="dish-name">{{ dish.name }}</div>
                <div class="dish-desc">{{ dish.categoryName || '美味菜品' }}</div>
                <div class="dish-price">{{ formatMoney(dish.price) }}</div>
              </div>

              <div class="dish-actions">
                <ElButton v-if="!cartStore.getQuantity(dish.id)" size="small" type="primary" class="add-btn" @click.stop="inc(dish.id)">
                  加入
                </ElButton>
                <div v-else class="quantity-controls">
                  <ElButton size="small" circle class="control-btn dec-btn" @click.stop="dec(dish.id)">
                    <ElIcon><Minus /></ElIcon>
                  </ElButton>
                  <span class="quantity" :key="cartStore.getQuantity(dish.id)">{{ cartStore.getQuantity(dish.id) }}</span>
                  <ElButton size="small" circle class="control-btn inc-btn" @click.stop="inc(dish.id)">
                    <ElIcon><Plus /></ElIcon>
                  </ElButton>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="!loading && !searchKeyword.trim()" class="search-placeholder">
          <div class="placeholder-icon">
            <ElIcon :size="48"><Search /></ElIcon>
          </div>
          <div class="placeholder-text">输入菜品名称开始搜索</div>
        </div>
      </div>
    </div>

    <!-- 购物车组件 -->
    <ShoppingCart v-if="hasItemsInCart" :quantities="cartStore.quantities" :dishes="dishes" @updateQuantity="updateQuantity" />

    <!-- 菜品详情弹窗 -->
    <Transition name="dish-detail-fade" mode="out-in">
      <DishDetail v-if="showDetail && selectedDish" :key="selectedDish.id" :dish="selectedDish" :quantity="cartStore.quantities[selectedDish.id] || 0"
        @close="closeDishDetail" @add-to-cart="handleAddToCartFromDetail" @toggle-favorite="handleToggleFavorite" />
    </Transition>
  </div>
</template>

<style scoped>
.search-page {
  min-height: 100vh;
  height: 100vh;
  background: #F5FAF8;
  --primary: #7FB8A3;
  --text-main: #2D3E4F;
  --text-sub: #5A6D7C;
  --text-muted: #8FA3B2;
  --bg-white: #ffffff;
  --border-color: #D8E8E0;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: stretch;
  overflow: hidden;
}

/* 头部 + 热门 + 结果区的纵向容器，避免与全屏 Loading 抢 flex 计算 */
.search-shell {
  flex: 1 1 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  overflow: hidden;
}

/* 搜索页面的购物车位于页面最低端 */
.search-page :deep(.shopping-cart) {
  bottom: 0;
  z-index: 50;
}

/* 搜索头部 */
.search-header {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background: transparent;
  margin-top: 10px;
  flex-shrink: 0;
}

.back-btn {
  width: 35px;
  height: 35px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(163, 205, 187, 0.3);
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(163, 205, 187, 0.15);
  transition: all 0.2s ease;
  margin-right: 8px;
  flex-shrink: 0;
}

.back-btn:active {
  transform: scale(0.92);
  background-color: #f7f8fa;
}

.back-btn :deep(.back-icon) {
  font-size: 20px;
  color: #1a202c;
  font-weight: bold;
}

/* 搜索栏 */
.search-bar {
  flex: 1;
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 20px;
  border: 1px solid rgba(163, 205, 187, 0.4);
  padding: 10px 14px;
  gap: 8px;
  margin-right: 0;
  min-width: 0;
}

.search-icon {
  color: #999;
  font-size: 16px;
  flex-shrink: 0;
}

.search-input-field {
  flex: 1;
  border: none;
  background: transparent;
  outline: none;
  font-size: 14px;
  color: #333;
}

.search-input-field::placeholder {
  color: #999;
}

/* 热门搜索 */
.hot-search-section {
  padding: 8px 16px;
  margin-top: 0;
  flex-shrink: 0;
}

/* 无结果状态出现动画 */
.fade-scale-enter-active {
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.fade-scale-leave-active {
  transition: all 0.3s ease;
}

.fade-scale-enter-from {
  opacity: 0;
  transform: scale(0.9);
}

.fade-scale-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

.hot-search-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
}

.hot-search-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.hot-tag {
  background: rgba(146, 141, 168, 0.1);
  color: #9f7990;
  padding: 8px 16px;
  border-radius: 16px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  animation: tagFadeIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
  opacity: 0;
  transform: translateY(10px);
}

@keyframes tagFadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.hot-tag:hover {
  background: rgba(146, 141, 168, 0.2);
  color: #837590;
}

.search-content {
  box-sizing: border-box;
  padding: 16px;
  flex: 1 1 0;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  position: relative;
  width: 100%;
  display: block;
  background: #F5FAF8;
}

.no-results {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 280px;
  padding: 40px 0;
}

.results-title {
  font-size: 14px;
  color: var(--text-muted);
  margin-bottom: 16px;
  padding: 0 4px;
}

.results-list {
  width: 100%;
  box-sizing: border-box;
}

.dish-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dish-item {
  background: var(--bg-white);
  border-radius: 16px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  animation: slideIn 0.4s ease-out forwards;
  opacity: 0;
  cursor: pointer;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.dish-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(79, 121, 99, 0.15);
  background: linear-gradient(135deg, #ffffff 0%, #fafafa 100%);
}

.dish-image-wrapper {
  position: relative;
  width: 80px;
  height: 80px;
  flex-shrink: 0;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.dish-item:hover .dish-image-wrapper {
  box-shadow: 0 4px 16px rgba(79, 121, 99, 0.2);
  transform: scale(1.02);
}

.dish-image {
  width: 80px;
  height: 80px;
  border-radius: 12px;
  object-fit: cover;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.dish-item:hover .dish-image {
  transform: scale(1.1);
}

.dish-image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, transparent 50%);
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.dish-item:hover .dish-image-overlay {
  opacity: 1;
}

.dish-details {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
}

.dish-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-main);
  line-height: 1.4;
  transition: color 0.3s ease;
}

.dish-item:hover .dish-name {
  color: var(--primary);
}

.dish-desc {
  font-size: 13px;
  color: var(--text-muted);
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dish-price {
  font-size: 18px;
  font-weight: 700;
  color: var(--primary);
  margin-top: 4px;
}

.dish-actions {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

:deep(.el-button.add-btn) {
  padding: 6px 12px !important;
  border-radius: 16px !important;
  font-size: 12px !important;
  font-weight: 600 !important;
  background-color: var(--primary) !important;
  border-color: var(--primary) !important;
  color: #ffffff !important;
  transition: all 0.2s ease !important;
}

:deep(.el-button.add-btn:hover),
:deep(.el-button.add-btn:focus),
:deep(.el-button.add-btn:active) {
  background-color: #b492a3 !important;
  border-color: #a28396 !important;
  color: #ffffff !important;
  outline: none !important;
}

:deep(.el-button.add-btn:active) {
  transform: scale(0.95);
}

.add-btn-enter-active {
  animation: bounceIn 0.3s ease-out;
}

@keyframes bounceIn {
  0% {
    transform: scale(0);
  }
  50% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
  }
}

.quantity-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  animation: fadeScaleIn 0.2s ease-out;
}

@keyframes fadeScaleIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.control-btn {
  width: 24px !important;
  height: 24px !important;
  border-radius: 50% !important;
  border: 1px solid var(--border-color) !important;
  background: var(--bg-white) !important;
  color: var(--text-sub) !important;
  font-size: 12px !important;
  transition: all 0.15s ease !important;
}

.control-btn:hover {
  border-color: var(--primary) !important;
  color: var(--primary) !important;
}

.control-btn:active {
  transform: scale(0.9) !important;
}

.control-btn.inc-btn:active {
  background-color: rgba(171, 154, 186, 0.1) !important;
}

.control-btn.dec-btn:active {
  background-color: rgba(245, 101, 101, 0.1) !important;
}

.quantity {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-main);
  min-width: 20px;
  text-align: center;
  transition: all 0.2s ease;
  animation: quantityChange 0.2s ease-out;
}

@keyframes quantityChange {
  0% {
    transform: scale(1.3);
  }
  100% {
    transform: scale(1);
  }
}

.search-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: min(420px, calc(100vh - 220px));
  padding: 40px 20px;
  text-align: center;
}

.placeholder-icon {
  color: var(--text-muted);
  margin-bottom: 16px;
  transform: translateY(-100px);
}

.placeholder-text {
  font-size: 16px;
  color: var(--text-sub);
  transform: translateY(-100px);
}

.dish-detail-fade-enter-active,
.dish-detail-fade-leave-active {
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.dish-detail-fade-enter-from {
  opacity: 0;
  transform: scale(0.96);
}

.dish-detail-fade-enter-to {
  opacity: 1;
  transform: scale(1);
}

.dish-detail-fade-leave-from {
  opacity: 1;
  transform: scale(1);
}

.dish-detail-fade-leave-to {
  opacity: 0;
  transform: scale(1);
}
</style>