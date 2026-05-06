<template>
  <!-- 数据加载中：全屏 Loading -->
  <Loading v-if="isLoading" :visible="true" :fullscreen="true" />

  <div class="dish-detail" v-else-if="dish">
    <div class="dish-scroll-area">
      <!-- 菜品图片区域 -->
      <div class="dish-image-container">
        <img
          v-if="dish.image"
          :key="dish.image"
          :src="dish.image"
          :alt="dish.name"
          class="dish-image"
          referrerpolicy="no-referrer"
          @load="handleImageLoaded"
          @error="handleImageError"
        >
        <div class="dish-image-placeholder" v-else>
          <el-icon :size="40">
            <Picture />
          </el-icon>
        </div>
        <div v-if="dish.image && imageLoading" class="dish-image-sheen" aria-hidden="true"></div>
        <div class="dish-image-overlay" aria-hidden="true"></div>
        <!-- 返回按钮 -->
        <button class="back-button" @click="handleClose">
          <el-icon class="back-icon">
            <ArrowLeft />
          </el-icon>
        </button>
        <!-- 收藏按钮 -->
        <button class="favorite-button" @click="handleToggleFavorite">
          <el-icon :size="20" :class="{ 'favorite-active': isFavorite }">
            <StarFilled v-if="isFavorite" />
            <Star v-else />
          </el-icon>
        </button>
      </div>

      <!-- 菜品信息区域 -->
      <div class="dish-info">
        <h1 class="dish-name">{{ dish.name }}</h1>
        <div class="price-container">
          <span class="price">¥{{ dish.price }}</span>
          <span class="sales-volume">月售 {{ dish.monthSales || 0 }}+</span>
        </div>
        <div class="tags" v-if="dish.tags && dish.tags.length > 0">
          <span v-for="(tag, index) in dish.tags" :key="index" class="tag" :class="index === 0 ? 'hot' : 'chef'">{{ tag }}</span>
        </div>
      </div>

      <!-- 营养价值区域 -->
      <div class="nutrition-section">
        <h3 class="section-title">
          <span class="section-icon"></span>
          营养价值
        </h3>
        <div class="nutrition-grid">
          <div class="nutrition-item">
            <span class="nutrition-value">{{ dish.nutrition.calories }}kcal</span>
            <span class="nutrition-label">卡路里</span>
          </div>
          <div class="nutrition-item">
            <span class="nutrition-value">{{ dish.nutrition.protein }}g</span>
            <span class="nutrition-label">蛋白质</span>
          </div>
          <div class="nutrition-item">
            <span class="nutrition-value">{{ dish.nutrition.fat }}g</span>
            <span class="nutrition-label">脂肪</span>
          </div>
          <div class="nutrition-item">
            <span class="nutrition-value">{{ dish.nutrition.carbs }}g</span>
            <span class="nutrition-label">碳水化合物</span>
          </div>
        </div>
      </div>

      <!-- 评价区域 -->
      <div class="reviews-section">
        <h3 class="section-title">
          <span class="section-icon"></span>
          用户评价
        </h3>
        <div v-if="dish.reviews && dish.reviews.length > 0">
          <div v-for="review in dish.reviews" :key="review.id" class="review-item">
            <div class="user-info">
              <div class="user-avatar">
                <img :src="review.avatar" :alt="review.userName">
              </div>
              <span class="user-name">{{ review.userName }}</span>
              <div class="rating-stars">
                <el-icon v-for="i in 5" :key="i" :class="{ 'star-active': i <= review.rating }">
                  <Star />
                </el-icon>
              </div>
            </div>
            <p class="review-content">{{ review.content }}</p>
          </div>
          <a href="#" class="view-all">查看全部评价</a>
        </div>
        <div v-else class="no-reviews">
          <p>暂无用户评价</p>
        </div>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <div class="bottom-bar">
      <div class="total-price">
        <span class="total-amount">¥{{ dish.price }}</span>
      </div>
      <button class="add-to-cart" @click="handleAddToCart">加入购物车</button>
    </div>
  </div>
  
  <!-- 无数据状态（路由未传菜名等情况） -->
  <div v-else class="loading-container">
    <div class="loading-text">暂无菜品信息</div>
  </div>
</template>

<script setup lang="ts">
import type { Dish } from '@/types'
import { ArrowLeft, Star, StarFilled, Picture } from '@element-plus/icons-vue'
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getMenuData } from '@/api/move/menu'
import { ElMessage } from 'element-plus'
import Loading from '@/components/Loading.vue'

const route = useRoute()
const router = useRouter()

// 定义props，支持作为弹窗组件使用
const props = defineProps<{
  dish?: DishDetail | any | null  // 支持DishDetail和Dish类型
  quantity?: number
}>()

// 定义emits
const emit = defineEmits<{
  close: []
  'add-to-cart': [dish: DishDetail]
  'toggle-favorite': [dish: DishDetail]
}>()

// 定义营养信息类型
interface Nutrition {
  calories: number
  protein: number
  fat: number
  carbs: number
}

// 定义用户评价类型
interface Review {
  id: number
  userName: string
  avatar: string
  rating: number
  content: string
}

// 定义菜品类型
interface DishDetail {
  id: number
  name: string
  price: number
  image: string
  description: string
  nutrition: Nutrition
  reviews?: Review[]
  tags?: string[]
  monthSales?: number
}

const dish = ref<DishDetail | null>(null)
const isFavorite = ref(false)
const quantity = ref(1)
const imageLoading = ref(true)
const isLoading = ref(true)

// 收藏状态持久化
const getDishFavoriteKey = (dishName: string) => `dish_favorite_${dishName.replace(/\s+/g, '')}`
const loadDishFavoriteStatus = (dishName: string): boolean => {
  const stored = localStorage.getItem(getDishFavoriteKey(dishName))
  return stored === 'true'
}
const saveDishFavoriteStatus = (dishName: string, isFav: boolean) => {
  localStorage.setItem(getDishFavoriteKey(dishName), String(isFav))
}

/** 仅用菜名占位，进入详情页即刻展示，避免全屏「加载中」 */
const createStubDish = (dishName: string): DishDetail => ({
  id: 0,
  name: dishName,
  price: 0,
  image: '',
  description: '',
  tags: [],
  monthSales: 0,
  nutrition: { calories: 0, protein: 0, fat: 0, carbs: 0 },
  reviews: []
})

const handleImageLoaded = () => {
  imageLoading.value = false
}

const handleImageError = () => {
  imageLoading.value = false
}

/** 与 AI 链接、后台 menuName 对齐：去首尾空白、去全角空格、压缩空格，便于匹配 */
const normalizeDishKey = (s: string) =>
  s.trim().replace(/\u3000/g, '').replace(/\s+/g, '')

const dishNameMatches = (query: string, menuLabel: string) => {
  const a = normalizeDishKey(query)
  const b = normalizeDishKey(menuLabel)
  if (!a || !b) return false
  if (a === b) return true
  if (menuLabel.trim() === query.trim()) return true
  return b.includes(a) || a.includes(b)
}

/** 后台列表字段可能为 image / imgUrl / cover 等 */
const pickMenuImage = (row: Record<string, unknown>): string => {
  const keys = ['image', 'imgUrl', 'imageUrl', 'cover', 'coverUrl', 'pic', 'img'] as const
  for (const k of keys) {
    const v = row[k]
    if (typeof v === 'string' && v.trim()) return v.trim()
  }
  return ''
}

// 辅助函数：清理营养价值数据，移除单位并转换为数字
const cleanNutritionValue = (value: any): number => {
  if (typeof value === 'string') {
    // 移除所有非数字字符（除了小数点和负号）
    const cleanValue = value.replace(/[^\d.-]/g, '')
    return parseFloat(cleanValue) || 0
  }
  return typeof value === 'number' ? value : 0
}

// 从API获取所有菜品数据
const fetchAllDishes = async (): Promise<any[]> => {
  try {
    console.log('🍽️ 开始请求菜品数据...')
    console.log('🍽️ 请求URL:', '/admin/menu/list')
    
    const response = await getMenuData()
    console.log('🍽️ 请求成功，完整响应对象:', response)
    console.log('🍽️ response.data:', response.data)
    console.log('🍽️ response.data.menus:', response.data?.menus)
    
    // 返回数据，兼容不同的响应格式
    if (response.data && response.data.menus) {
      console.log('🍽️ 找到数据格式: response.data.menus，数量:', response.data.menus.length)
      console.log('🍽️ 第一个菜品数据:', JSON.stringify(response.data.menus[0], null, 2))
      return response.data.menus
    } else if (Array.isArray(response.data)) {
      console.log('🍽️ 找到数据格式: response.data是数组，数量:', response.data.length)
      return response.data
    }
    
    console.log('🍽️ 未找到正确的数据格式，response:', JSON.stringify(response, null, 2))
    return []
  } catch (error) {
    console.error('🍽️ 获取菜品数据失败:', error)
    return []
  }
}

// 根据菜品名称查找菜品数据
const findDishByName = async (dishName: string): Promise<DishDetail | null> => {
  // 优先从API获取数据
  try {
    const dishes = await fetchAllDishes()
    
    console.log('🍽️ 查找菜品:', dishName)
    console.log('🍽️ 可用菜品列表:', dishes.map(d => d.menuName || d.name))
    
    const foundDish = dishes.find((d) => {
      const label = d.menuName || d.name
      return label ? dishNameMatches(dishName, String(label)) : false
    })
    
    if (foundDish) {
      console.log('🍽️ 找到匹配的菜品:', foundDish)
      
      // 仅从API的comments字段获取评价数据
      const reviews = foundDish.comments?.map((comment: any, index: number) => ({
        id: index + 1,
        userName: comment.userName,
        avatar: comment.avatar,
        rating: comment.rating,
        content: comment.content
      })) || []
      
      const img = pickMenuImage(foundDish as Record<string, unknown>)
      
      return {
        id: foundDish.id,
        name: foundDish.menuName || foundDish.name,
        price: foundDish.price || 0,
        image: img,
        description: foundDish.desc || foundDish.description || '暂无详细信息',
        tags: foundDish.tags || [],
        monthSales: foundDish.monthSales || 0,
        nutrition: {
          calories: cleanNutritionValue(foundDish.nutrition?.calories) || Math.floor(Math.random() * 500) + 100,
          protein: cleanNutritionValue(foundDish.nutrition?.protein) || Math.floor(Math.random() * 30) + 5,
          fat: cleanNutritionValue(foundDish.nutrition?.fat) || Math.floor(Math.random() * 25) + 5,
          carbs:
            cleanNutritionValue(foundDish.nutrition?.carbs) ||
            cleanNutritionValue(foundDish.nutrition?.carbohydrate) ||
            Math.floor(Math.random() * 40) + 10
        },
        reviews
      }
    }
    
    console.log('🍽️ 未找到匹配的菜品')
  } catch (error) {
    console.error('🍽️ 获取菜品数据失败:', error)
  }
  
  // 如果API没有数据，返回默认数据（带有模拟值）
  return {
    id: Date.now(),
    name: dishName,
    price: Math.floor(Math.random() * 50) + 10,
    image: `https://picsum.photos/seed/${encodeURIComponent(dishName)}/400/300`,
    description: '暂无详细信息',
    tags: ['推荐', '热销'],
    monthSales: Math.floor(Math.random() * 500) + 100,
    nutrition: {
      calories: Math.floor(Math.random() * 500) + 100,
      protein: Math.floor(Math.random() * 30) + 5,
      fat: Math.floor(Math.random() * 25) + 5,
      carbs: Math.floor(Math.random() * 40) + 10
    },
    reviews: []
  }
}

// 将Dish类型转换为DishDetail类型
const convertDishToDishDetail = (inputDish: any): DishDetail => {
  // 从comments字段获取评价数据（优先使用）
  // 兼容：
  // - comments: [{ userName, avatar, rating, content }]
  // - reviews: { total, list: [...] } (src/types/Dish)
  // - reviews: Review[] (详情页内部结构)
  const reviews =
    inputDish.comments?.map((comment: any, index: number) => ({
      id: index + 1,
      userName: comment.userName,
      avatar: comment.avatar,
      rating: comment.rating,
      content: comment.content
    })) ||
    inputDish.reviews?.list?.map((review: any, index: number) => ({
      id: review.id ?? index + 1,
      userName: review.userName,
      avatar: review.avatar,
      rating: review.rating,
      content: review.content
    })) ||
    (Array.isArray(inputDish.reviews)
      ? inputDish.reviews.map((review: any, index: number) => ({
          id: review.id ?? index + 1,
          userName: review.userName,
          avatar: review.avatar,
          rating: review.rating,
          content: review.content
        }))
      : [])

  // 从salesVolume字符串中提取月售数字，例如"月售 620+份" -> 620
  let monthSales = 0
  if (inputDish.monthSales) {
    monthSales = inputDish.monthSales
  } else if (inputDish.salesVolume) {
    const match = inputDish.salesVolume.match(/(\d+)/)
    if (match) {
      monthSales = parseInt(match[1], 10)
    }
  }

  console.log('🍽️ convertDishToDishDetail - inputDish:', inputDish)
  console.log('🍽️ convertDishToDishDetail - monthSales:', monthSales)
  console.log('🍽️ convertDishToDishDetail - tags:', inputDish.tags)

  return {
    id: inputDish.id,
    name: inputDish.name,
    price: inputDish.price,
    image: pickMenuImage(inputDish as Record<string, unknown>),
    description: inputDish.desc || '暂无详细信息',
    tags: inputDish.tags || [],
    monthSales: monthSales,
    nutrition: {
      calories: cleanNutritionValue(inputDish.nutrition?.calories) || 0,
      protein: cleanNutritionValue(inputDish.nutrition?.protein) || 0,
      fat: cleanNutritionValue(inputDish.nutrition?.fat) || 0,
      carbs:
        cleanNutritionValue(inputDish.nutrition?.carbs) ||
        cleanNutritionValue((inputDish.nutrition as { carbohydrate?: number })?.carbohydrate) ||
        0
    },
    reviews
  }
}

/** 路由页：先同步占位（本函数在首个 await 前已写好 dish），再拉取完整数据，避免全屏「加载中」与首屏闪「暂无」 */
const loadFromRoute = async () => {
  isLoading.value = true

  if (props.dish) {
    dish.value = convertDishToDishDetail(props.dish)
    isLoading.value = false
    return
  }

  const rawName = route.params.name as string | undefined
  if (!rawName) {
    dish.value = null
    isLoading.value = false
    return
  }

  let dishName: string
  try {
    dishName = decodeURIComponent(rawName)
  } catch {
    dish.value = null
    isLoading.value = false
    return
  }

  dish.value = createStubDish(dishName)
  imageLoading.value = false
  // 恢复收藏状态
  isFavorite.value = loadDishFavoriteStatus(dishName)

  try {
    const full = await findDishByName(dishName)
    if (full) {
      dish.value = full
      imageLoading.value = !!full.image
      // 确保收藏状态正确
      isFavorite.value = loadDishFavoriteStatus(full.name)
    }
  } catch (error) {
    console.error('获取菜品详情失败:', error)
  } finally {
    isLoading.value = false
  }
}

const handleClose = () => {
  if (props.dish) {
    // 如果是弹窗模式，触发关闭事件
    emit('close')
  } else {
    // 如果是页面模式，返回上一页
    router.back()
  }
}

const handleAddToCart = () => {
  if (dish.value) {
    if (props.dish) {
      // 弹窗模式，触发事件给父组件处理
      emit('add-to-cart', dish.value)
    } else {
      // 页面模式，直接处理
      console.log('添加到购物车:', dish.value.name)
      alert(`${dish.value.name} 已添加到购物车`)
    }
  }
}

const handleToggleFavorite = () => {
  isFavorite.value = !isFavorite.value
  if (dish.value) {
    // 保存收藏状态到 localStorage
    saveDishFavoriteStatus(dish.value.name, isFavorite.value)
    
    if (isFavorite.value) {
      ElMessage.success('收藏成功')
    }
    if (props.dish) {
      // 弹窗模式，触发事件给父组件处理
      emit('toggle-favorite', dish.value)
    } else {
      // 页面模式，直接处理
      console.log('切换收藏状态:', dish.value.name, isFavorite.value)
    }
  }
}

// 监听props变化，支持弹窗模式下的数据更新
watch(() => props.dish, (newDish) => {
  if (newDish) {
    dish.value = convertDishToDishDetail(newDish)
    imageLoading.value = !!dish.value?.image
    // 恢复收藏状态
    isFavorite.value = loadDishFavoriteStatus(newDish.name)
  }
}, { immediate: true })

watch(() => route.params.name, () => {
  loadFromRoute()
}, { immediate: true })

watch(() => dish.value?.image, (newImage) => {
  imageLoading.value = !!newImage
})
</script>

<style scoped>
.dish-detail {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: white;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  animation: dishDetailEnter 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}

.dish-scroll-area {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding-bottom: env(safe-area-inset-bottom, 20px);
}

/* 菜品图片区域 */
.dish-image-container {
  position: relative;
  width: 100%;
  height: 280px;
  overflow: hidden;
  flex-shrink: 0;
  background: linear-gradient(180deg, #f8f8f8 0%, #f0f0f0 100%);
}

.dish-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transform: scale(1.02);
  filter: saturate(1.05) contrast(1.04);
  animation: dishImageIn 0.35s ease-out both;
}

.dish-image-sheen {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: rgba(255, 255, 255, 0.02);
  overflow: hidden;
  animation: sheenFadeIn 0.18s ease-out both;
}

.dish-image-sheen::before {
  content: '';
  position: absolute;
  top: -40%;
  left: -60%;
  width: 55%;
  height: 180%;
  transform: rotate(18deg) translate3d(0, 0, 0);
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.45) 48%,
    rgba(255, 255, 255, 0) 100%
  );
  filter: blur(0.2px);
  opacity: 0.9;
  animation: dishSheenMove 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) infinite;
}

.dish-image-overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(120% 80% at 50% 18%, rgba(255, 255, 255, 0.38) 0%, rgba(255, 255, 255, 0) 55%),
    radial-gradient(90% 70% at 50% 120%, rgba(0, 0, 0, 0.28) 0%, rgba(0, 0, 0, 0) 58%),
    linear-gradient(180deg, rgba(0, 0, 0, 0.18) 0%, rgba(0, 0, 0, 0) 40%, rgba(0, 0, 0, 0.18) 100%);
}

.dish-image-overlay::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 56px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.92) 70%, #ffffff 100%);
}

.dish-image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ccc;
  background: linear-gradient(90deg, #f3f4f6 0%, #eef1f5 20%, #f3f4f6 40%);
  background-size: 200% 100%;
  animation: shimmer 1.2s ease-in-out infinite;
}

.back-button {
  position: absolute;
  top: 20px;
  left: 20px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(163, 205, 187, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 18px;
  z-index: 10;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  box-shadow: 0 2px 8px rgba(163, 205, 187, 0.15);
  transition: all 0.2s ease;
}

.back-button:hover {
  background-color: rgba(255, 255, 255, 0.95);
  box-shadow: 0 4px 16px rgba(163, 205, 187, 0.25);
  transform: scale(1.05);
}

.back-button:active {
  transform: scale(0.95);
  box-shadow: 0 1px 4px rgba(163, 205, 187, 0.1);
}

.favorite-button {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(163, 205, 187, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 18px;
  z-index: 10;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  box-shadow: 0 2px 8px rgba(163, 205, 187, 0.15);
  transition: all 0.2s ease;
  color: #999;
}

.favorite-button:hover {
  background-color: rgba(255, 255, 255, 0.95);
  box-shadow: 0 4px 16px rgba(163, 205, 187, 0.25);
  transform: scale(1.05);
  color: #8BC48B;
}

.favorite-button:active {
  transform: scale(0.95);
  box-shadow: 0 1px 4px rgba(163, 205, 187, 0.1);
}

.favorite-button.favorited {
  color: #e87878;
}

@keyframes dishImageIn {
  0% {
    opacity: 0;
    transform: scale(1.06);
  }
  100% {
    opacity: 1;
    transform: scale(1.02);
  }
}

@keyframes shimmer {
  0% {
    background-position: 0% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

@keyframes dishSheenMove {
  0% {
    transform: rotate(18deg) translate3d(-120%, 0, 0);
  }
  100% {
    transform: rotate(18deg) translate3d(220%, 0, 0);
  }
}

@keyframes sheenFadeIn {
  0% {
    opacity: 0;
  }
  100% {
    opacity: 1;
  }
}

/* 页面整体进入动画 */
@keyframes dishDetailEnter {
  0% {
    opacity: 0;
    transform: translateY(30px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 内容区块级联进入动画 */
@keyframes dishContentEnter {
  0% {
    opacity: 0;
    transform: translateY(20px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .dish-detail,
  .dish-info,
  .nutrition-section,
  .reviews-section,
  .bottom-bar {
    animation: none;
  }

  .dish-image {
    animation: none;
  }

  .dish-image-sheen,
  .dish-image-sheen::before {
    animation: none;
  }
}

.el-icon {
  color: #000000;
}

.el-icon.favorite-active {
  color: #B88B8D;
}

/* 菜品信息区域 */
.dish-info {
  background-color: white;
  padding: 20px;
  border-bottom: 1px solid #e8e8e8;
  border-radius: 18px 18px 0 0;
  margin-top: -18px;
  position: relative;
  z-index: 2;
  box-shadow: 0 -10px 24px rgba(0, 0, 0, 0.08);
  animation: dishContentEnter 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) 0.1s both;
}

.dish-name {
  font-size: 24px;
  font-weight: bold;
  margin: 0 0 10px 0;
}

.price-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.price {
  font-size: 28px;
  font-weight: bold;
  color: rgb(186, 156, 201);
}

.sales-volume {
  font-size: 14px;
  color: #999;
}

.tags {
  display: flex;
  gap: 10px;
}

.tag {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.tag.hot {
  background-color: #F4F3F7;
  color: #ada7c7;
}

.tag.chef {
  background-color: #f6ffed;
  color: #52c41a;
}

/* 营养价值区域 */
.nutrition-section {
  background-color: white;
  margin-top: 10px;
  padding: 20px;
  border-bottom: 1px solid #e8e8e8;
  animation: dishContentEnter 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) 0.15s both;
}

.section-title {
  display: flex;
  align-items: center;
  font-size: 16px;
  font-weight: bold;
  margin: 0 0 15px 0;
}

.section-icon {
  margin-right: 8px;
  display: inline-block;
  width: 3px;
  height: 12px;
  border-radius: 2px;
  background-color: #d2acae;
  vertical-align: middle;
  font-size: 0;
}

.nutrition-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.nutrition-item {
  position: relative;
}

.nutrition-item:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 50%;
  right: -10px;
  width: 2px;
  height: 30px;
  transform: translateY(-50%);
  border-radius: 99px;
  background: linear-gradient(
    180deg,
    rgba(171, 154, 186, 0) 0%,
    rgba(171, 154, 186, 0.5) 48%,
    rgba(171, 154, 186, 0) 100%
  );
  box-shadow: 0 0 0 1px rgba(171, 154, 186, 0.06);
}

.nutrition-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.nutrition-label {
  font-size: 12px;
  color: #999;
  margin-bottom: 5px;
}

.nutrition-value {
  font-size: 14px;
  font-weight: 500;
}

/* 用户评价区域 */
.reviews-section {
  background-color: white;
  margin-top: 10px;
  padding: 20px;
  padding-bottom: 200px; /* 进一步增加底部空白 */
  /* 移除固定高度，让内容自然流动 */
  /* 为底部操作栏留出空间 */
  animation: dishContentEnter 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) 0.2s both;
}

.review-item {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.review-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  overflow: hidden;
  border: 1px solid #eee;
  flex-shrink: 0;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-name {
  font-size: 16px;
  font-weight: 700;
  color: #333;
  flex: 1;
}

.rating-stars {
  display: flex;
  gap: 2px;
}

.rating-stars .el-icon {
  font-size: 14px;
  color: #e0e0e0;
}

.rating-stars .star-active {
  color: #dca2ba;
}

.review-content {
  font-size: 15px;
  line-height: 1.6;
  color: #555;
  margin: 0;
  letter-spacing: 0.3px;
}

.no-reviews {
  text-align: center;
  padding: 40px 0;
  color: #999;
  font-size: 14px;
}

.view-all {
  margin-left: auto;
  font-size: 14px;
  color: #c5a7c0;
  text-decoration: none;
  font-weight: 500;
}

/* 底部操作栏 */
.bottom-bar {
  background-color: white;
  padding: 15px 20px;
  padding-bottom: calc(15px + env(safe-area-inset-bottom, 0px));
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #e8e8e8;
  flex-shrink: 0;
  z-index: 1001;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
  animation: dishContentEnter 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) 0.25s both;
}

.total-price {
  display: flex;
  align-items: center;
}

.total-amount {
  font-size: 24px;
  font-weight: bold;
  color: rgb(195, 163, 188);
}

.add-to-cart {
  background-color: rgb(215, 175, 212);
  color: white;
  border: none;
  border-radius: 20px;
  padding: 10px 30px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
}

.add-to-cart:hover {
  background-color: #c4a1b9;
}

/* 加载状态样式 */
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f8f9fa;
}

.loading-text {
  font-size: 16px;
  color: #928DA8;
  font-weight: 500;
}

/* 菜品信息区域 */
.dish-info {
  background-color: white;
  padding: 16px;
  border-bottom: 1px solid #eee;
  border-radius: 16px 16px 0 0;
  margin-top: -16px;
  position: relative;
  z-index: 2;
}

.dish-name {
  font-size: 20px;
  font-weight: bold;
  margin: 0 0 8px 0;
  color: #1a1a1a;
}

.price-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.price {
  font-size: 24px;
  font-weight: bold;
  color: #c5a7c0;
}

.sales-volume {
  font-size: 13px;
  color: #999;
}

.tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.tag {
  padding: 3px 10px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 500;
}

.tag.hot {
  background-color: #f5f5f7;
  color: #8e8e93;
}

.tag.chef {
  background-color: #f6ffed;
  color: #52c41a;
}

/* 营养价值区域 */
.nutrition-section {
  background-color: white;
  margin-top: 8px;
  padding: 16px;
}

.section-title {
  display: flex;
  align-items: center;
  font-size: 15px;
  font-weight: bold;
  margin: 0 0 12px 0;
  color: #1a1a1a;
}

.section-icon {
  margin-right: 8px;
  display: inline-block;
  width: 3px;
  height: 12px;
  border-radius: 2px;
  background-color: #c5a7c0;
  vertical-align: middle;
}

.nutrition-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.nutrition-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 10px 4px;
  background: #fafafa;
  border-radius: 10px;
}

.nutrition-value {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.nutrition-label {
  font-size: 11px;
  color: #999;
}

/* 用户评价区域 */
.reviews-section {
  background-color: white;
  margin-top: 8px;
  padding: 16px;
  padding-bottom: 100px;
}

.review-item {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f5f5f5;
}

.review-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  border: 1px solid #f0f0f0;
  flex-shrink: 0;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  flex: 1;
}

.rating-stars {
  display: flex;
  gap: 2px;
}

.rating-stars .el-icon {
  font-size: 12px;
  color: #e0e0e0;
}

.rating-stars .star-active {
  color: #ffc107;
}

.review-content {
  font-size: 14px;
  line-height: 1.5;
  color: #666;
  margin: 0;
}

.no-reviews {
  text-align: center;
  padding: 30px 0;
  color: #999;
  font-size: 14px;
}

.view-all {
  display: block;
  text-align: center;
  margin-top: 12px;
  font-size: 14px;
  color: #c5a7c0;
  text-decoration: none;
  font-weight: 500;
}

/* 底部操作栏 */
.bottom-bar {
  position: relative;
  background-color: white;
  padding: 12px 16px;
  padding-bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #f0f0f0;
  flex-shrink: 0;
  z-index: 1001;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
}

.total-price {
  display: flex;
  align-items: center;
}

.total-amount {
  font-size: 22px;
  font-weight: bold;
  color: #c5a7c0;
}

.add-to-cart {
  background-color: #c5a7c0;
  color: white;
  border: none;
  border-radius: 20px;
  padding: 10px 24px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.add-to-cart:hover {
  background-color: #b396af;
}

.add-to-cart:active {
  transform: scale(0.98);
}

/* 加载状态样式 */
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f8f9fa;
}

.loading-text {
  font-size: 16px;
  color: #928DA8;
  font-weight: 500;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .dish-detail {
    width: 100vw;
    height: 100vh;
    height: 100dvh;
  }

  .dish-image-container {
    height: 240px;
  }

  .dish-info {
    padding: 14px;
    margin-top: -14px;
  }

  .dish-name {
    font-size: 18px;
  }

  .price {
    font-size: 22px;
  }

  .nutrition-grid {
    gap: 6px;
  }

  .nutrition-item {
    padding: 8px 2px;
  }

  .nutrition-value {
    font-size: 13px;
  }

  .nutrition-label {
    font-size: 10px;
  }

  .bottom-bar {
    padding: 10px 14px;
  }

  .total-amount {
    font-size: 20px;
  }

  .add-to-cart {
    padding: 8px 20px;
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .dish-image-container {
    height: 200px;
  }

  .dish-info {
    padding: 12px;
    margin-top: -12px;
  }

  .dish-name {
    font-size: 17px;
    margin-bottom: 6px;
  }

  .price-container {
    margin-bottom: 10px;
  }

  .price {
    font-size: 20px;
  }

  .sales-volume {
    font-size: 12px;
  }

  .tag {
    font-size: 11px;
    padding: 3px 8px;
  }

  .nutrition-section {
    padding: 12px;
  }

  .section-title {
    font-size: 14px;
    margin-bottom: 10px;
  }

  .reviews-section {
    padding: 12px;
  }

  .review-item {
    padding: 10px 0;
    margin-bottom: 12px;
  }

  .user-avatar {
    width: 36px;
    height: 36px;
  }

  .user-name {
    font-size: 13px;
  }

  .review-content {
    font-size: 13px;
  }

  .bottom-bar {
    padding: 8px 12px;
  }

  .total-amount {
    font-size: 18px;
  }

  .add-to-cart {
    padding: 8px 16px;
    font-size: 13px;
  }
}
</style>