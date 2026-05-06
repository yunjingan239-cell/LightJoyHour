<script setup lang='ts'>
defineOptions({
  name: 'home'
})

import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import HomeHeader from './components/HomeHeader.vue'
import OrderTab from './components/OrderTab.vue'
import MerchantTab from './components/MerchantTab.vue'
import ShoppingCart from './components/ShoppingCart.vue'
import DishDetail from './components/DishDetail.vue'
import type { TabKey, Category, Dish } from '@/types'
import { getMenuData, deleteMenu } from '@/api/move/menu'
import { UserRole } from '@/types'
import { useCartStore } from '@/stores/cart'
import { useAppStore } from '@/stores/app'
import { useFavoriteStore } from '@/stores/favorite'

const router = useRouter()
const route = useRoute()
const cartStore = useCartStore()
const appStore = useAppStore()
const favoriteStore = useFavoriteStore()

const activeTab = ref<TabKey>('order')

// 菜品详情状态
const showDetail = ref(false)
const selectedDish = ref<Dish | null>(null)

const shop = ref({
  name: '悦享轻食光',
  businessHours: '09:00~22:00',
  takeMode: '堂食 \\ 预约'
})

// Category data - will be extracted from API data
const categories = ref<Category[]>([])

// Dish data
const dishes = ref<Dish[]>([])

// Get menu data
const fetchMenuData = async () => {
  try {
    // 检查本地缓存
    const cachedData = localStorage.getItem('menuData')
    const cachedTime = localStorage.getItem('menuDataTime')
    const now = Date.now()
    const cacheExpiry = 5 * 60 * 1000 // 5分钟缓存

    // 检查是否需要刷新（cachedTime为0表示强制刷新）
    const shouldRefresh = !cachedData || !cachedTime || parseInt(cachedTime) === 0 || now - parseInt(cachedTime) >= cacheExpiry

    if (!shouldRefresh && cachedData) {
      const parsedData = JSON.parse(cachedData)
      categories.value = parsedData.categories
      dishes.value = parsedData.dishes
      return
    }

    let hasApiData = false
    
    try {
      const res = await getMenuData()

      if (res.code === 200 && res.data && res.data.menus) {
        const menuList = res.data.menus
        hasApiData = true

        // Extract categories
        const categorySet = new Set<string>()
        menuList.forEach(item => {
          if (item.category) {
            categorySet.add(item.category)
          }
        })

        categories.value = Array.from(categorySet).map((name, index) => ({
          id: index.toString(), // Generate simple ID
          name: name
        }))

        // Map dish data
        dishes.value = menuList.map(item => {
          // Find corresponding category
          const category = categories.value.find(c => c.name === item.category)
          const categoryId = category ? category.id : 'other'
          
          return {
            id: item.id,
            categoryId: categoryId,
            name: item.menuName,
            desc: item.desc || item.description || (item.status === 'outOfStock' ? 'Out of stock' : ''),
            price: item.price,
            image: item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=60', // Default image
            tags: item.tags,
            salesVolume: item.monthSales ? `月售 ${item.monthSales}+份` : '月售 0份',
            nutrition: item.nutrition ? {
              calories: `${item.nutrition.calories}kcal`,
              protein: `${item.nutrition.protein}g`,
              fat: `${item.nutrition.fat}g`,
              carbs: `${item.nutrition.carbohydrate}g`
            } : undefined,
            reviews: item.comments ? {
              total: item.comments.length,
              list: item.comments.map((comment, index) => ({
                id: index + 1,
                userName: comment.userName,
                avatar: comment.avatar,
                rating: comment.rating,
                content: comment.content
              }))
            } : undefined
          }
        })

      }
    } catch (apiError) {
      console.error('API request failed, using cached/local data:', apiError)
    }

    // 合并本地添加的菜品（即使API成功也需要合并）
    const localDishes = localStorage.getItem('localDishes')
    if (localDishes) {
      try {
        const parsedLocalDishes = JSON.parse(localDishes)
        // 过滤掉已存在的菜品（根据id）
        const existingIds = new Set(dishes.value.map(d => d.id))
        const newDishes = parsedLocalDishes.filter((d: any) => !existingIds.has(d.id))
        
        // 将新菜品添加到列表开头
        dishes.value = [...newDishes.map((d: any) => ({
          id: d.id,
          categoryId: categories.value.find((c: any) => c.name === d.category)?.id || 'other',
          name: d.name,
          desc: d.desc,
          price: d.price,
          image: d.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=60',
          tags: d.tags,
          salesVolume: d.monthSales ? `月售 ${d.monthSales}+份` : '月售 0份',
          nutrition: d.nutrition && d.nutrition.calories > 0 ? {
            calories: `${d.nutrition.calories}kcal`,
            protein: `${d.nutrition.protein}g`,
            fat: `${d.nutrition.fat}g`,
            carbs: `${d.nutrition.carbohydrate}g`
          } : undefined
        })), ...dishes.value]
      } catch (e) {
        console.error('Failed to parse local dishes:', e)
      }
    }

    // 如果没有任何数据，使用默认分类
    if (!hasApiData && categories.value.length === 0) {
      categories.value = [
        { id: '1', name: '轻食沙拉' },
        { id: '2', name: '主食便当' },
        { id: '3', name: '汤品' },
        { id: '4', name: '饮品' },
        { id: '5', name: '甜点' },
        { id: '6', name: '其他' }
      ]
    }

    // 缓存数据
    localStorage.setItem('menuData', JSON.stringify({
      categories: categories.value,
      dishes: dishes.value
    }))
    localStorage.setItem('menuDataTime', now.toString())
  } catch (error) {
    console.error('Failed to fetch menu data:', error)
  }
}

onMounted(() => {
  fetchMenuData()
  cartStore.initialize()
  favoriteStore.loadFromStorage()
  
  // 监听路由变化，当从添加菜品页面返回时刷新数据
  const unsubscribe = router.afterEach((to, from) => {
    if (from.path === '/manage/add-dish' && to.path === '/home') {
      fetchMenuData()
    }
  })
  
  // 在组件卸载时取消监听
  onUnmounted(() => {
    unsubscribe()
  })
})

const activeCategoryId = ref('all')

// Recommended dishes - simple logic: take first 6 items from first category, or randomly take 6
const recommendDishes = computed(() => {
  if (categories.value.length > 0) {
    const firstCatId = categories.value[0].id
    return dishes.value.filter((d) => d.categoryId === firstCatId).slice(0, 6)
  }
  return dishes.value.slice(0, 6)
})

const filteredDishes = computed(() => {
  if (!activeCategoryId.value || activeCategoryId.value === 'all') return dishes.value
  return dishes.value.filter((d) => d.categoryId === activeCategoryId.value)
})

const totalCount = computed(() => cartStore.totalCount)
const totalPrice = computed(() => cartStore.calculateCartTotal(dishes.value))
const formatMoney = (v: number) => `${v.toFixed(0)}`

const selectCategory = (id: string) => {
  activeCategoryId.value = id
}

const inc = (dishId: number) => {
  cartStore.increaseQuantity(dishId)
}

const dec = async (dishId: number) => {
  if (appStore.currentRole === UserRole.MERCHANT) {
    await handleDeleteDish(dishId)
  } else {
    cartStore.decreaseQuantity(dishId)
  }
}

const updateQuantity = (dishId: number, quantity: number) => {
  cartStore.updateQuantity(dishId, quantity)
}

const goCart = () => {
  router.push('/checkout')
}

const handleRecommendAddToCart = (dish: Dish) => {
  inc(dish.id)
}

// 菜品详情相关方法
const openDishDetail = (dish: Dish) => {
  selectedDish.value = dish
  showDetail.value = true
}

const closeDishDetail = () => {
  showDetail.value = false
  selectedDish.value = null
}

const handleAddToCartFromDetail = (dish: { id: number }) => {
  inc(dish.id)
}

const handleToggleFavorite = (dish: { id: number }) => {
  console.log('Toggle favorite for dish:', dish.id)
  favoriteStore.toggleFavorite(dish.id)
}

const handleEditDish = (dish: Dish) => {
  router.push(`/manage/edit-dish/${dish.id}`)
}

const handleDeleteDish = async (dishId: number) => {
  try {
    await deleteMenu(dishId)
    dishes.value = dishes.value.filter((d) => d.id !== dishId)
  } catch (error) {
    console.error('删除菜品失败:', error)
    alert('删除失败，请重试')
  }
}

// 监听query参数变化，自动打开菜品详情
watch(() => route.query.dishId, (dishId) => {
  if (dishId && dishes.value.length > 0) {
    // 处理dishId可能是数组的情况
    const dishIdStr = Array.isArray(dishId) ? dishId[0] : dishId
    if (dishIdStr) {
      const dish = dishes.value.find(d => d.id === parseInt(dishIdStr))
      if (dish) {
        openDishDetail(dish)
      }
    }
    // 清除URL中的dishId参数
    router.replace({ query: {} })
  }
}, { immediate: true })

</script>

<template>
  <div class="home">
    <HomeHeader :shop="shop" :active-tab="activeTab" :recommend-dishes="recommendDishes" :quantities="cartStore.quantities" :current-role="appStore.currentRole"
      @update:active-tab="activeTab = $event" @add-to-cart="handleRecommendAddToCart" @inc="inc" @dec="dec" @open-detail="openDishDetail" @edit="handleEditDish" />
      
    <ShoppingCart :quantities="cartStore.quantities" :dishes="dishes" @update-quantity="updateQuantity" />
    
    <transition name="home-tab" mode="out-in">
      <OrderTab v-if="activeTab === 'order'" key="tab-order" :categories="categories" :active-category-id="activeCategoryId"
        :filtered-dishes="filteredDishes" :quantities="cartStore.quantities" :current-role="appStore.currentRole"
        @select-category="selectCategory" @inc="inc" @dec="dec" @open-detail="openDishDetail" @edit="handleEditDish" />

      <MerchantTab v-else key="tab-merchant" :shop="shop" />
    </transition>

    <!-- 菜品详情弹窗 -->
    <DishDetail v-if="showDetail && selectedDish" :dish="selectedDish" :quantity="cartStore.quantities[selectedDish.id] || 0" 
      @close="closeDishDetail" @add-to-cart="handleAddToCartFromDetail" @toggle-favorite="handleToggleFavorite" />
  </div>
</template>

<style scoped>
.home {
  --primary: #cfa7b5;
  --text-main: #2D3E4F;
  --text-sub: #8b8e94;
  --text-muted: #9aa0a6;
  --bg-white: #ffffff;
  --bg-page: #F4F9F7;
  --border-color: #F0F0F0;

  background: var(--bg-page);
  box-sizing: border-box;
}

.home-tab-enter-active,
.home-tab-leave-active {
  transition:
    opacity 0.34s cubic-bezier(0.4, 0, 0.2, 1),
    transform 0.34s cubic-bezier(0.4, 0, 0.2, 1);
}

.home-tab-enter-from {
  opacity: 0;
  transform: translateY(16px);
}

.home-tab-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>