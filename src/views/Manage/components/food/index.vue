<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import LazyImage from '@/components/LazyImage.vue'
import { useFavoriteStore } from '@/stores/favorite'
import { ElMessage } from 'element-plus'

defineOptions({
  name: 'menu-expand'
})

const router = useRouter()
const favoriteStore = useFavoriteStore()

// 随机图片高度：130~220px，步长15px
const getRandomHeight = () => {
  const min = 130
  const max = 220
  const step = 15
  const steps = Math.floor((max - min) / step) + 1
  const randomIndex = Math.floor(Math.random() * steps)
  return min + randomIndex * step
}

// 本地笔记
interface LocalNote {
  id: number
  title: string
  status: string
  image: string
  author: string
  likes: number
  avatar: string
  imageHeight: number
  isLocal?: boolean
}

// 笔记列表类型
const notesWithHeight = ref<(LocalNote & { isFavorited?: boolean })[]>([])
const loading = ref(true)
const error = ref('')

// 从本地存储获取笔记
const getLocalNotes = (): LocalNote[] => {
  const savedNotes = localStorage.getItem('localNotes')
  if (!savedNotes) return []
  
  try {
    const notes = JSON.parse(savedNotes)
    // 获取当前用户信息
    const savedUser = localStorage.getItem('my_app_user_info')
    const currentUser = savedUser ? JSON.parse(savedUser) : null
    const currentUserAvatar = currentUser?.avatar || ''
    
    return notes.map((note: any) => ({
      id: note.id,
      title: note.title,
      status: note.status,
      image: note.image,
      author: note.author,
      likes: note.likes,
      // 如果作者是"我"，使用当前用户头像
      avatar: note.author === '我' && currentUserAvatar 
        ? currentUserAvatar 
        : (note.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${note.author}`),
      imageHeight: getRandomHeight(),
      isLocal: true
    }))
  } catch {
    return []
  }
}

// 从 mock 接口获取数据
const fetchNotes = async () => {
  try {
    loading.value = true
    error.value = ''
    const response = await fetch('https://mock.presstime.cn/mock/6959bac04f1762182ebc4c64/api/notes')
    const data = await response.json()
    
    if (data.code === 200) {
      // 转换数据格式
      const mockNotes = data.data.notes.map((note: any) => ({
        id: note.id,
        title: note.title,
        status: note.status,
        image: note.cover,
        author: note.author,
        likes: note.likeCount,
        avatar: note.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${note.author}`
      }))
      
      // 生成不重复的高度
      const usedHeights = new Set<number>()
      const notesWithMockHeight = mockNotes.map((note: LocalNote) => {
        let height
        do {
          height = getRandomHeight()
        } while (usedHeights.has(height))
        usedHeights.add(height)
        return {
          ...note,
          imageHeight: height,
          isLocal: false
        }
      })
      
      // 获取本地笔记
      const localNotes = getLocalNotes()
      
      // 合并：本地笔记在前，mock笔记在后，并添加收藏状态
      notesWithHeight.value = [
        ...localNotes.map((note: LocalNote) => ({
          ...note,
          isFavorited: favoriteStore.isFavoriteNote(note.id)
        })),
        ...notesWithMockHeight.map((note: LocalNote) => ({
          ...note,
          isFavorited: favoriteStore.isFavoriteNote(note.id)
        }))
      ]
    } else {
      // 如果API失败，只显示本地笔记
      notesWithHeight.value = getLocalNotes().map((note: LocalNote) => ({
        ...note,
        isFavorited: favoriteStore.isFavoriteNote(note.id)
      }))
      error.value = ''
    }
  } catch (err) {
    console.error('获取数据出错:', err)
    // 网络错误时只显示本地笔记
    notesWithHeight.value = getLocalNotes().map(note => ({
      ...note,
      isFavorited: favoriteStore.isFavoriteNote(note.id)
    }))
    error.value = ''
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchNotes()
  
  // 监听路由变化，当从添加笔记页面返回时刷新列表
  const unwatch = router.afterEach((to, from) => {
    if (from.path === '/manage/add-note' && to.path.startsWith('/manage')) {
      fetchNotes()
    }
  })
  
  // 在组件卸载时取消监听
  onUnmounted(() => {
    unwatch()
  })
})

// 处理添加笔记按钮点击
const handleAddNote = () => {
  router.push('/manage/add-note')
}

// 处理卡片点击，跳转到详情页面
const handleCardClick = (noteId: number, isLocal: boolean) => {
  if (isLocal) {
    router.push(`/manage/note/local/${noteId}`)
  } else {
    router.push(`/manage/note/${noteId}`)
  }
}

// 刷新列表
const refreshNotes = () => {
  fetchNotes()
}

// 切换收藏状态
const toggleFavorite = (noteId: number, event: Event) => {
  event.stopPropagation()
  const note = notesWithHeight.value.find(n => n.id === noteId)
  if (note) {
    if (note.isFavorited) {
      favoriteStore.removeFavoriteNote(noteId)
      note.isFavorited = false
      ElMessage.success('取消收藏成功')
    } else {
      favoriteStore.addFavoriteNote(noteId)
      note.isFavorited = true
      ElMessage.success('收藏成功')
    }
  }
}
</script>

<template>
  <div class="menu-expand">
    <div class="note-header">
      <div class="header-left">
        <span class="pill-icon"></span>
        <h2 class="header-title">研发笔记</h2>
      </div>
      <button class="add-btn" @click="handleAddNote">+ 添加笔记</button>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading">
      <div class="loading-spinner"></div>
      <p>加载中...</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="error">
      <p>{{ error }}</p>
      <button class="retry-btn" @click="fetchNotes">重试</button>
    </div>

    <!-- 笔记列表 -->
    <div v-else class="notes-grid">
      <div v-for="note in notesWithHeight" :key="note.id" class="note-card" @click="handleCardClick(note.id, note.isLocal || false)">
        <div class="status-tag" :class="note.status">
          {{ note.status }}
        </div>

        <div class="note-image" :style="{ height: note.imageHeight + 'px' }">
          <LazyImage :src="note.image" :alt="note.title" width="100%" height="100%" />
        </div>

        <div class="note-content">
          <h3 class="note-title">{{ note.title }}</h3>

          <div class="author-info">
            <img :src="note.avatar" :alt="note.author" class="author-avatar">
            <span class="author-name">{{ note.author }}</span>
            <div class="like-count">
              <span class="like-icon">★</span>
              {{ note.likes }}
            </div>
            <!-- <div class="favorite-btn" @click="toggleFavorite(note.id, $event)">
              <span :class="{ 'favorited': note.isFavorited }">♡</span>
            </div> -->
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.menu-expand {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: transparent;
  padding: 8px 2px 8px 2px;
  overflow-x: hidden;
  overflow-y: auto;
}

.note-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 12px 16px; 
  border-radius: 14px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pill-icon {
  width: 8px;
  height: 20px;
  background: linear-gradient(180deg, #A3CDBB 0%, #8DA68D 100%);
  border-radius: 10px;
  display: inline-block;
  box-shadow: 0 2px 4px rgba(141, 166, 141, 0.2);
  position: relative;
  overflow: hidden;
}

.pill-icon::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 50%;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.2) 0%, transparent 100%);
}

.header-title {
  font-size: 17px;
  font-weight: 700;
  color: #1f1d1d; 
  margin: 0;
  letter-spacing: 1px;
}

.add-btn {
  background: linear-gradient(135deg, #bbd1ca, #c1d0d7);
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.add-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(146, 141, 168, 0.3);
}

/* 卡片网格 - 瀑布流两列布局（交错效果） */
.notes-grid {
  display: block;
  column-count: 2;
  column-gap: 12px;
  flex: 1;
  padding: 0 4px;
}

/* 笔记卡片 - 自适应高度 */
.note-card {
  background: white;
  width: 100%;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  position: relative;
  display: flex;
  flex-direction: column;
  break-inside: avoid;
  margin-bottom: 12px;
}


.note-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
  cursor: pointer;
}

.note-card:active {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

/* 状态标签 */
.status-tag {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  z-index: 10;
}
.status-tag.研发中 {
  background: linear-gradient(135deg, rgba(230, 200, 210, 0.8), rgba(216, 184, 200, 0.6));
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(230, 200, 210, 0.3);
}

.status-tag.已上线 {
  background: linear-gradient(135deg, rgba(230, 200, 210, 0.7), rgba(216, 184, 200, 0.5));
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(230, 200, 210, 0.2);
}

.status-tag.测试中,
.status-tag.调数据 { 
  background: linear-gradient(135deg, rgba(230, 200, 210, 0.6), rgba(216, 184, 200, 0.4));
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(230, 200, 210, 0.2);
}

.status-tag.讨论中 {
  background: linear-gradient(135deg, rgba(230, 200, 210, 0.5), rgba(216, 184, 200, 0.3));
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(230, 200, 210, 0.15);
}

.status-tag.published {
  background: linear-gradient(135deg, rgba(163, 205, 187, 0.8), rgba(141, 166, 141, 0.6));
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(163, 205, 187, 0.3);
}

/* 图片 - 随机高度实现交错 */
.note-image {
  width: 100%;
  overflow: hidden;
  transition: height 0.3s ease;
}

.note-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
  display: block;
}

.note-card:hover .note-image img {
  transform: scale(1.05);
}

/* 内容 */
.note-content {
  padding: 12px;
}

.note-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin: 0 0 10px 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 作者信息 */
.author-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.author-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  margin-right: 6px;
}

.author-name {
  flex: 1;
  font-size: 10px;
  color: #666;
}

.like-count {
  display: flex;
  align-items: center;
  font-size: 12px;
  color: #f09da1;
}

.like-icon {
  margin-right: 3px;
  font-size: 14px;
}

/* 收藏按钮 */
.favorite-btn {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 12px;
  transition: all 0.2s ease;
}

.favorite-btn span {
  font-size: 18px;
  color: #ccc;
  transition: all 0.2s ease;
}

.favorite-btn span.favorited {
  color: #ff6b6b;
}

.favorite-btn:hover {
  background: rgba(255, 107, 107, 0.1);
}

.favorite-btn:active {
  transform: scale(0.9);
}

/* 加载状态 */
.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: #666;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #A3CDBB;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 错误状态 */
.error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: #ff6b6b;
  text-align: center;
  padding: 0 20px;
}

.retry-btn {
  margin-top: 16px;
  background: #A3CDBB;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.retry-btn:hover {
  background: #8FB5A6;
  transform: translateY(-2px);
}

/* 响应式 */
@media (max-width: 768px) {
  .notes-grid {
    column-count: 2;
    column-gap: 10px;
  }

  .header {
    flex-direction: row;
    align-items: center;
    gap: 0;
  }

  .menu-expand {
    padding: 16px 12px;
  }

  .note-content {
    padding: 10px;
  }

  .note-title {
    font-size: 13px;
    margin-bottom: 8px;
  }

}
</style>