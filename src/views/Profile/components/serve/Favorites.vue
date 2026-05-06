<script setup lang="ts">
import { useRouter } from 'vue-router'
import { Star, StarFilled } from '@element-plus/icons-vue'
import { ref, onMounted, computed, watch } from 'vue'
import BackIcon from '@/components/BackIcon.vue'
import { getMenuData, type MenuDetail } from '@/api/move/menu'
import { useFavoriteStore } from '@/stores/favorite'
import { useAppStore } from '@/stores/app'
import { UserRole } from '@/types'

const router = useRouter()
const favoriteStore = useFavoriteStore()
const appStore = useAppStore()

// 判断是否是商家端
const isMerchant = computed(() => appStore.currentRole === UserRole.MERCHANT)

// 所有菜品数据
const allDishes = ref<MenuDetail[]>([])

// 所有笔记数据
const allNotes = ref<any[]>([])

// 筛选分类
const activeCategory = ref('全部')
const categories = ref<string[]>(['全部', '主食', '热菜', '汤类', '小吃', '饮品'])

// 当前显示类型：菜品或笔记
const activeType = ref<'dish' | 'note'>('dish')

onMounted(() => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
  appStore.initializeAuth()
  favoriteStore.loadFromStorage()
  fetchMenuData()
  fetchNotesData()
})

// 从API获取菜品数据
const fetchMenuData = async () => {
  try {
    const res = await getMenuData()
    if (res.code === 200 && res.data && res.data.menus) {
      allDishes.value = res.data.menus
      // 获取分类
      const categorySet = new Set<string>()
      res.data.menus.forEach(item => {
        if (item.category) {
          categorySet.add(item.category)
        }
      })
      categories.value = ['全部', ...Array.from(categorySet)]
    }
  } catch (error) {
    console.error('Failed to fetch menu data:', error)
  }
}

// 获取本地笔记
const getLocalNotes = () => {
  try {
    const savedNotes = localStorage.getItem('localNotes')
    if (!savedNotes) return []
    
    const notes = JSON.parse(savedNotes)
    const savedUser = localStorage.getItem('my_app_user_info')
    const currentUser = savedUser ? JSON.parse(savedUser) : null
    const currentUserAvatar = currentUser?.avatar || ''
    
    return notes.map((note: any) => ({
      id: note.id,
      title: note.title,
      status: note.status,
      cover: note.image,
      author: note.author,
      avatar: note.author === '我' && currentUserAvatar 
        ? currentUserAvatar 
        : (note.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${note.author}`),
      isLocal: true
    }))
  } catch {
    return []
  }
}

// 从API获取笔记数据
const fetchNotesData = async () => {
  try {
    const response = await fetch('https://mock.presstime.cn/mock/6959bac04f1762182ebc4c64/api/notes')
    const data = await response.json()
    let mockNotes: any[] = []
    if (data.code === 200) {
      mockNotes = data.data.notes.map((note: any) => ({
        ...note,
        isLocal: false
      }))
    }
    const localNotes = getLocalNotes()
    allNotes.value = [...localNotes, ...mockNotes]
  } catch (error) {
    console.error('Failed to fetch notes data:', error)
    allNotes.value = getLocalNotes()
  }
}

// 获取收藏的菜品
const favoriteDishes = computed<MenuDetail[]>(() => {
  return favoriteStore.getFavoriteDishes(allDishes.value) as MenuDetail[]
})

// 获取收藏的笔记
const favoriteNotes = computed(() => {
  return allNotes.value.filter(note => favoriteStore.isFavoriteNote(note.id))
})

// 过滤后的菜品
const filteredDishes = computed(() => {
  if (activeCategory.value === '全部') {
    return favoriteDishes.value
  }
  return favoriteDishes.value.filter(dish => dish.category === activeCategory.value)
})

// 切换分类
const switchCategory = (category: string) => {
    activeCategory.value = category
}

// 切换显示类型
const switchType = (type: 'dish' | 'note') => {
    activeType.value = type
}

// 取消收藏菜品
const toggleDishFavorite = (id: number) => {
    favoriteStore.removeFavorite(id)
}

// 取消收藏笔记
const toggleNoteFavorite = (id: number) => {
    favoriteStore.removeFavoriteNote(id)
}

// 跳转到菜品详情页
const goToDishDetail = (dish: MenuDetail) => {
    router.push({
        path: '/home',
        query: { dishId: dish.id }
    })
}

// 跳转到笔记详情页
const goToNoteDetail = (noteId: number, isLocal?: boolean) => {
    if (isLocal) {
        router.push(`/manage/note/local/${noteId}`)
    } else {
        router.push(`/manage/note/${noteId}`)
    }
}
</script>

<template>
    <div class="sub-page">
        <div class="header">
            <div class="back-btn" @click="router.back()">
                <BackIcon />
            </div>
            <h1 class="title">我的收藏</h1>
            <div class="placeholder"></div>
        </div>
        
        <!-- 类型切换 - 仅商家端显示 -->
        <div v-if="isMerchant" class="type-tabs">
            <div class="type-tabs-left">
                <el-select 
                    v-if="activeType === 'dish'" 
                    v-model="activeCategory" 
                    class="category-select"
                    placeholder="分类筛选"
                    size="small"
                >
                    <el-option
                        v-for="category in categories"
                        :key="category"
                        :label="category"
                        :value="category"
                    />
                </el-select>
            </div>
            <div class="type-tabs-right">
                <button 
                    class="type-tab"
                    :class="{ active: activeType === 'dish' }"
                    @click="switchType('dish')"
                >
                    收藏菜品
                </button>
                <button 
                    class="type-tab"
                    :class="{ active: activeType === 'note' }"
                    @click="switchType('note')"
                >
                    收藏笔记
                </button>
            </div>
        </div>
        
        <!-- 收藏菜品列表 -->
        <div v-if="activeType === 'dish'" class="content">
            <div class="dish-grid">
                <div 
                    v-for="dish in filteredDishes" 
                    :key="dish.id"
                    class="dish-card"
                    @click="goToDishDetail(dish)"
                >
                    <div class="dish-image-container">
                        <img :src="dish.image" :alt="dish.menuName" class="dish-image" />
                        <el-icon class="favorite-icon" @click.stop="toggleDishFavorite(dish.id)">
                            <StarFilled />
                        </el-icon>
                    </div>
                    <div class="dish-info">
                        <div class="dish-name">{{ dish.menuName }}</div>
                        <div class="dish-price">
                            <span class="price-value">¥{{ dish.price }}</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- 空状态 -->
            <div v-if="filteredDishes.length === 0" class="empty-state">
                <p>暂无收藏的菜品</p>
            </div>
        </div>
        
        <!-- 收藏笔记列表 -->
        <div v-if="activeType === 'note'" class="content">
            <div class="note-list">
                <div 
                    v-for="note in favoriteNotes" 
                    :key="note.id"
                    class="note-card"
                    @click="goToNoteDetail(note.id, note.isLocal)"
                >
                    <div class="note-image">
                        <img :src="note.cover || note.image" :alt="note.title" />
                    </div>
                    <div class="note-info">
                        <div class="note-title">{{ note.title }}</div>
                        <div class="note-meta">
                            <span class="note-author">{{ note.author }}</span>
                            <span class="note-status" :class="note.status">{{ note.status }}</span>
                        </div>
                    </div>
                    <el-icon class="note-favorite-icon" @click.stop="toggleNoteFavorite(note.id)">
                        <StarFilled />
                    </el-icon>
                </div>
            </div>
            
            <!-- 空状态 -->
            <div v-if="favoriteNotes.length === 0" class="empty-state">
                <p>暂无收藏的笔记</p>
            </div>
        </div>
    </div>
</template>

<style scoped>
.sub-page {
    min-height: 100vh;
    background: #F4F9F7;
}

.header {
    position: sticky;
    top: 0;
    display: flex;
    align-items: center;
    height: 64px;
    padding: 0 16px;
    background-color: #ffffff;
    z-index: 10;
    border-bottom: 1px solid rgba(163, 205, 187, 0.15);
}

.placeholder {
    width: 40px;
    margin-left: 16px;
}

.back-btn {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #ffffff;
    border: 1px solid rgba(163, 205, 187, 0.3);
    box-shadow: 0 2px 8px rgba(163, 205, 187, 0.1);
    cursor: pointer;
    transition: all 0.2s ease;
    margin-right: 16px;
}

.back-btn:active {
    transform: scale(0.92);
    background-color: #F4F9F7;
}

.back-btn :deep(.back-icon) {
    font-size: 20px;
    color: #1a202c;
    font-weight: bold;
}

.title {
    flex: 1;
    text-align: center;
    font-size: 19px;
    font-weight: 800;
    color: #1a202c;
    letter-spacing: 0.5px;
}

/* 类型切换标签 - 优化版 */
.type-tabs {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 16px;
    background: transparent;
    margin-bottom: 4px;
    border-radius: 0px;
    box-shadow: none;
}

.type-tabs-left,
.type-tabs-right {
    display: flex;
    align-items: center;
}

.type-tabs-right {
    gap: 10px;
}

/* 分类下拉框优化 */
.category-select {
    width: 110px;
}

.category-select :deep(.el-select__wrapper) {
    border-radius: 20px;
    background: #f5f7fa !important;
    box-shadow: none;
    border: 1px solid #e8ecef;
    padding: 0 12px;
    height: 36px;
    transition: all 0.3s ease;
}

.category-select :deep(.el-select__wrapper:hover) {
    border-color: #A3CDBB;
    background: #f0f5f2 !important;
}

.category-select :deep(.el-select__wrapper.is-focused) {
    border-color: #8DA68D;
    box-shadow: 0 0 0 2px rgba(141, 166, 141, 0.15);
}

/* 选中项文字颜色 - 绿色 */
.category-select :deep(.el-select__selected-item) {
    font-size: 13px;
    color: #4A6B5C !important;
    font-weight: 500;
}

/* 下拉框placeholder文字颜色 - 绿色 */
.category-select :deep(.el-select__placeholder) {
    color: #4A6B5C !important;
}

/* 下拉框输入文字颜色 - 绿色 */
.category-select :deep(.el-select__input) {
    color: #4A6B5C !important;
}

/* 下拉框文本颜色 - 绿色 */
.category-select :deep(.el-select__text) {
    color: #4A6B5C !important;
}

/* 下拉选项文字颜色 - 绿色 */
.category-select :deep(.el-option) {
    color: #4A6B5C !important;
}

.category-select :deep(.el-option span) {
    color: #4A6B5C !important;
}

/* 下拉选项悬停文字颜色 */
.category-select :deep(.el-option:hover) {
    color: #4A6B5C !important;
}

.category-select :deep(.el-option:hover span) {
    color: #4A6B5C !important;
}

/* 选中状态文字颜色 */
.category-select :deep(.el-option.is-selected) {
    color: #4A6B5C !important;
    font-weight: 600;
}

.category-select :deep(.el-option.is-selected span) {
    color: #4A6B5C !important;
}

/* 下拉箭头颜色 */
.category-select :deep(.el-select__caret) {
    color: #8DA68D !important;
}

.category-select :deep(.el-select__caret:hover) {
    color: #6B8A7A !important;
}

/* 类型按钮优化 */
.type-tab {
    padding: 8px 20px;
    border: none;
    border-radius: 20px;
    background: #f5f7fa;
    font-size: 14px;
    font-weight: 500;
    color: #666;
    cursor: pointer;
    transition: all 0.25s ease;
    white-space: nowrap;
}

.type-tab:hover {
    background: #e8ecef;
    color: #4A6B5C;
}

.type-tab.active {
    background: linear-gradient(135deg, #A3CDBB, #8DA68D);
    color: white;
    box-shadow: 0 2px 10px rgba(141, 166, 141, 0.3);
}

/* 响应式优化 */
@media (max-width: 480px) {
    .type-tabs {
        flex-direction: column;
        align-items: stretch;
        gap: 10px;
        padding: 12px;
    }
    
    .type-tabs-right {
        justify-content: space-between;
    }
    
    .type-tab {
        flex: 1;
        text-align: center;
        padding: 8px 12px;
        font-size: 13px;
    }
    
    .category-select {
        width: 100%;
    }
}

/* 菜品列表 */
.content {
    padding: 15px;
}

.dish-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 15px;
}

.dish-card {
    background: white;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    transition: all 0.3s ease;
    animation: slideInFromLeft 0.5s ease-out forwards;
    opacity: 0;
}

.dish-card:nth-child(1) { animation-delay: 0.1s; }
.dish-card:nth-child(2) { animation-delay: 0.15s; }
.dish-card:nth-child(3) { animation-delay: 0.2s; }
.dish-card:nth-child(4) { animation-delay: 0.25s; }
.dish-card:nth-child(5) { animation-delay: 0.3s; }
.dish-card:nth-child(6) { animation-delay: 0.35s; }
.dish-card:nth-child(7) { animation-delay: 0.4s; }
.dish-card:nth-child(8) { animation-delay: 0.45s; }
.dish-card:nth-child(n+9) { animation-delay: 0.5s; }

@keyframes slideInFromLeft {
    from {
        opacity: 0;
        transform: translateX(-30px);
    }
    to {
        opacity: 1;
        transform: translateX(0);
    }
}

.dish-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.dish-image-container {
    position: relative;
    width: 100%;
    padding-top: 100%;
    overflow: hidden;
}

.dish-image {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.dish-tag {
    position: absolute;
    top: 10px;
    left: -20px;
    padding: 4px 25px;
    font-size: 12px;
    font-weight: bold;
    color: white;
    transform: rotate(-45deg);
    z-index: 2;
}

.tag-frequent {
    background: #dc8e92;
}

.tag-try {
    background: #88caae;
}

.favorite-icon {
    position: absolute;
    top: 10px;
    right: 10px;
    font-size: 20px;
    color: #f07b81;
    cursor: pointer;
    z-index: 2;
}

.dish-info {
    padding: 12px;
}

.dish-name {
    font-size: 14px;
    font-weight: bold;
    color: #333;
    margin-bottom: 8px;
}

.dish-price {
    margin-bottom: 10px;
}

.price-label {
    font-size: 10px;
    color: #999;
    text-transform: uppercase;
    margin-right: 5px;
}

.price-value {
    font-size: 14px;
    font-weight: bold;
    color: #928DA8;
}

.dish-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.action-icon {
    font-size: 18px;
    color: #999;
    cursor: pointer;
    transition: color 0.3s ease;
}

.action-icon:hover {
    color: #928DA8;
}

/* 响应式调整 */
@media (max-width: 480px) {
    .dish-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 10px;
    }
    
    .dish-info {
        padding: 10px;
    }
    
    .dish-name {
        font-size: 13px;
    }
    
    .price-value {
        font-size: 13px;
    }
}

/* 笔记列表 */
.note-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.note-card {
    display: flex;
    align-items: center;
    background: white;
    border-radius: 12px;
    padding: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    cursor: pointer;
    transition: all 0.3s ease;
    animation: slideInFromLeft 0.5s ease-out forwards;
    opacity: 0;
}

.note-card:nth-child(1) { animation-delay: 0.1s; }
.note-card:nth-child(2) { animation-delay: 0.15s; }
.note-card:nth-child(3) { animation-delay: 0.2s; }
.note-card:nth-child(4) { animation-delay: 0.25s; }
.note-card:nth-child(5) { animation-delay: 0.3s; }
.note-card:nth-child(6) { animation-delay: 0.35s; }
.note-card:nth-child(7) { animation-delay: 0.4s; }
.note-card:nth-child(8) { animation-delay: 0.45s; }
.note-card:nth-child(n+9) { animation-delay: 0.5s; }

.note-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.note-image {
    width: 80px;
    height: 80px;
    border-radius: 8px;
    overflow: hidden;
    flex-shrink: 0;
}

.note-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.note-info {
    flex: 1;
    margin-left: 12px;
}

.note-title {
    font-size: 15px;
    font-weight: 600;
    color: #333;
    margin-bottom: 8px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.note-meta {
    display: flex;
    align-items: center;
    gap: 10px;
}

.note-author {
    font-size: 12px;
    color: #999;
}

.note-status {
    padding: 2px 8px;
    border-radius: 10px;
    font-size: 11px;
    font-weight: 500;
}

.note-status.研发中 {
    background: rgba(255, 149, 0, 0.15);
    color: #ff9500;
}

.note-status.已上线 {
    background: rgba(82, 196, 26, 0.15);
    color: #52c41a;
}

.note-status.测试中 {
    background: rgba(250, 173, 20, 0.15);
    color: #faad14;
}

.note-favorite-icon {
    font-size: 20px;
    color: #ff6b6b;
    cursor: pointer;
    margin-left: 10px;
}

/* 空状态 */
.empty-state {
    text-align: center;
    padding: 60px 20px;
}

.empty-state p {
    color: #999;
    font-size: 15px;
    margin: 0;
}
</style>