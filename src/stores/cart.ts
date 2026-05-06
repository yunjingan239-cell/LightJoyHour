import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Dish } from '@/types'

export const useCartStore = defineStore('cart', () => {
  // 状态
  const quantities = ref<Record<number, number>>({})

  // 计算属性
  const totalCount = computed(() => {
    return Object.values(quantities.value).reduce((sum, n) => sum + n, 0)
  })

  const totalPrice = computed(() => {
    return Object.entries(quantities.value).reduce((sum, [dishId, quantity]) => {
      return sum + (Number(dishId) * quantity) // 这里需要外部传入菜品价格信息
    }, 0)
  })

  const cartItems = computed(() => {
    return Object.entries(quantities.value)
      .filter(([_, quantity]) => quantity > 0)
      .map(([dishId, quantity]) => ({
        dishId: Number(dishId),
        quantity
      }))
  })

  // 方法
  const setQuantities = (newQuantities: Record<number, number>) => {
    quantities.value = { ...newQuantities }
    saveToStorage()
  }

  const increaseQuantity = (dishId: number) => {
    quantities.value[dishId] = (quantities.value[dishId] || 0) + 1
    saveToStorage()
  }

  const decreaseQuantity = (dishId: number) => {
    const cur = quantities.value[dishId] || 0
    if (cur <= 1) {
      delete quantities.value[dishId]
    } else {
      quantities.value[dishId] = cur - 1
    }
    saveToStorage()
  }

  const updateQuantity = (dishId: number, quantity: number) => {
    if (quantity <= 0) {
      delete quantities.value[dishId]
    } else {
      quantities.value[dishId] = quantity
    }
    saveToStorage()
  }

  const clearCart = () => {
    quantities.value = {}
    saveToStorage()
  }

  const getQuantity = (dishId: number) => {
    return quantities.value[dishId] || 0
  }

  // 计算指定菜品的总价（需要外部传入菜品价格）
  const calculateItemTotal = (dishId: number, price: number) => {
    const quantity = quantities.value[dishId] || 0
    return quantity * price
  }

  // 计算购物车总价（需要外部传入菜品列表）
  const calculateCartTotal = (dishes: Dish[]) => {
    return cartItems.value.reduce((sum, item) => {
      const dish = dishes.find(d => d.id === item.dishId)
      if (dish) {
        return sum + (dish.price * item.quantity)
      }
      return sum
    }, 0)
  }

  // 持久化到localStorage
  const saveToStorage = () => {
    try {
      localStorage.setItem('cart_quantities', JSON.stringify(quantities.value))
    } catch (error) {
      console.error('保存购物车数据失败:', error)
    }
  }

  // 从localStorage恢复
  const loadFromStorage = () => {
    try {
      const raw = localStorage.getItem('cart_quantities')
      if (raw) {
        quantities.value = JSON.parse(raw)
      }
    } catch (error) {
      console.error('加载购物车数据失败:', error)
      quantities.value = {}
    }
  }

  // 初始化
  const initialize = () => {
    loadFromStorage()
  }

  return {
    // 状态
    quantities,
    
    // 计算属性
    totalCount,
    totalPrice,
    cartItems,
    
    // 方法
    setQuantities,
    increaseQuantity,
    decreaseQuantity,
    updateQuantity,
    clearCart,
    getQuantity,
    calculateItemTotal,
    calculateCartTotal,
    initialize
  }
})
