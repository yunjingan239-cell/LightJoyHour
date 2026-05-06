import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Dish } from '@/types'
import type { MenuDetail } from '@/api/move/menu'

// 联合类型，支持 Dish 和 MenuDetail
type DishLike = Dish | MenuDetail

export const useFavoriteStore = defineStore('favorite', () => {
  // 收藏的菜品ID列表
  const favoriteDishIds = ref<(number | string)[]>([])
  
  // 收藏的笔记ID列表（新增）
  const favoriteNoteIds = ref<(number | string)[]>([])

  // 获取收藏的菜品列表（需要传入所有菜品数据）
  const getFavoriteDishes = (allDishes: DishLike[]) => {
    return allDishes.filter(dish => favoriteDishIds.value.includes(dish.id))
  }

  // 检查菜品是否已收藏
  const isFavoriteDish = (dishId: number | string) => {
    return favoriteDishIds.value.includes(dishId)
  }
  
  // 检查笔记是否已收藏（新增）
  const isFavoriteNote = (noteId: number | string) => {
    return favoriteNoteIds.value.includes(noteId)
  }
  
  // 通用检查是否已收藏（兼容旧代码）
  const isFavorite = (id: number | string, type: 'dish' | 'note' = 'dish') => {
    if (type === 'note') {
      return isFavoriteNote(id)
    }
    return isFavoriteDish(id)
  }

  // 添加菜品收藏
  const addFavoriteDish = (dishId: number | string) => {
    if (!favoriteDishIds.value.includes(dishId)) {
      favoriteDishIds.value.push(dishId)
      saveToStorage()
    }
  }
  
  // 添加笔记收藏（新增）
  const addFavoriteNote = (noteId: number | string) => {
    if (!favoriteNoteIds.value.includes(noteId)) {
      favoriteNoteIds.value.push(noteId)
      saveToStorage()
    }
  }
  
  // 通用添加收藏（兼容旧代码）
  const addFavorite = (id: number | string, type: 'dish' | 'note' = 'dish') => {
    if (type === 'note') {
      addFavoriteNote(id)
    } else {
      addFavoriteDish(id)
    }
  }

  // 取消菜品收藏
  const removeFavoriteDish = (dishId: number | string) => {
    const index = favoriteDishIds.value.indexOf(dishId)
    if (index > -1) {
      favoriteDishIds.value.splice(index, 1)
      saveToStorage()
    }
  }
  
  // 取消笔记收藏（新增）
  const removeFavoriteNote = (noteId: number | string) => {
    const index = favoriteNoteIds.value.indexOf(noteId)
    if (index > -1) {
      favoriteNoteIds.value.splice(index, 1)
      saveToStorage()
    }
  }
  
  // 通用取消收藏（兼容旧代码）
  const removeFavorite = (id: number | string, type: 'dish' | 'note' = 'dish') => {
    if (type === 'note') {
      removeFavoriteNote(id)
    } else {
      removeFavoriteDish(id)
    }
  }

  // 切换菜品收藏状态
  const toggleFavoriteDish = (dishId: number | string) => {
    if (isFavoriteDish(dishId)) {
      removeFavoriteDish(dishId)
    } else {
      addFavoriteDish(dishId)
    }
  }
  
  // 切换笔记收藏状态（新增）
  const toggleFavoriteNote = (noteId: number | string) => {
    if (isFavoriteNote(noteId)) {
      removeFavoriteNote(noteId)
    } else {
      addFavoriteNote(noteId)
    }
  }
  
  // 通用切换收藏状态（兼容旧代码）
  const toggleFavorite = (id: number | string, type: 'dish' | 'note' = 'dish') => {
    if (type === 'note') {
      toggleFavoriteNote(id)
    } else {
      toggleFavoriteDish(id)
    }
  }

  // 清空所有收藏
  const clearFavorites = () => {
    favoriteDishIds.value = []
    favoriteNoteIds.value = []
    saveToStorage()
  }

  // 获取菜品收藏数量
  const favoriteDishCount = computed(() => favoriteDishIds.value.length)
  
  // 获取笔记收藏数量（新增）
  const favoriteNoteCount = computed(() => favoriteNoteIds.value.length)
  
  // 总收藏数量（兼容旧代码）
  const favoriteCount = computed(() => favoriteDishIds.value.length + favoriteNoteIds.value.length)

  // 持久化到localStorage
  const saveToStorage = () => {
    try {
      localStorage.setItem('favorite_dish_ids', JSON.stringify(favoriteDishIds.value))
      localStorage.setItem('favorite_note_ids', JSON.stringify(favoriteNoteIds.value))
    } catch (error) {
      console.error('保存收藏数据失败:', error)
    }
  }

  // 从localStorage恢复
  const loadFromStorage = () => {
    try {
      const rawDish = localStorage.getItem('favorite_dish_ids')
      if (rawDish) {
        favoriteDishIds.value = JSON.parse(rawDish)
      }
      
      const rawNote = localStorage.getItem('favorite_note_ids')
      if (rawNote) {
        favoriteNoteIds.value = JSON.parse(rawNote)
      }
    } catch (error) {
      console.error('加载收藏数据失败:', error)
      favoriteDishIds.value = []
      favoriteNoteIds.value = []
    }
  }

  // 初始化
  const initialize = () => {
    // 清空现有收藏数据（根据用户需求）
    favoriteDishIds.value = []
    favoriteNoteIds.value = []
    saveToStorage()
    // loadFromStorage() // 注释掉，改为直接清空
  }

  return {
    // 状态
    favoriteDishIds,
    favoriteNoteIds,
    
    // 计算属性
    favoriteCount,
    favoriteDishCount,
    favoriteNoteCount,
    
    // 方法
    getFavoriteDishes,
    isFavorite,
    isFavoriteDish,
    isFavoriteNote,
    addFavorite,
    addFavoriteDish,
    addFavoriteNote,
    removeFavorite,
    removeFavoriteDish,
    removeFavoriteNote,
    toggleFavorite,
    toggleFavoriteDish,
    toggleFavoriteNote,
    clearFavorites,
    initialize,
    loadFromStorage
  }
})