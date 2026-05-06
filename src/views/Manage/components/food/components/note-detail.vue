<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowLeft, Star, User, Timer, CollectionTag, Watch } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useFavoriteStore } from '@/stores/favorite'

// 风味标签样式封装
const tagStyles = [
  { name: 'tag-sweet-low', bg: '#FDF7F8', color: '#D4868E', border: '#D4868E' },
  { name: 'tag-ice-brew', bg: '#FCF8F0', color: '#B98F4F', border: '#EBD8B1' },
  { name: 'tag-spring-limited', bg: '#FDF7F5', color: '#D4866F', border: '#EBD8B1' },
  { name: 'tag-fresh-floral', bg: '#E8F0EB', color: '#7BA89A', border: '#A3CDBB' },
  { name: 'tag-tipsy', bg: '#F0EDF9', color: '#9B82D7', border: '#9B82D7' },
  { name: 'tag-spring', bg: '#E8F5F0', color: '#7BA89A', border: '#A3CDBB' }
]

// 标签样式分配器
const tagStyleAssigner = {
  usedIndexes: new Set(),
  
  getStyle(index: number) {
    // 如果所有样式都已使用，重置
    if (this.usedIndexes.size >= tagStyles.length) {
      this.usedIndexes.clear()
    }
    
    // 获取可用样式索引
    let styleIndex = index % tagStyles.length
    while (this.usedIndexes.has(styleIndex)) {
      styleIndex = (styleIndex + 1) % tagStyles.length
    }
    
    this.usedIndexes.add(styleIndex)
    return tagStyles[styleIndex].name
  },
  
  reset() {
    this.usedIndexes.clear()
  }
}

// 获取标签样式类名
const getTagClass = (tag: string, index: number) => {
  return tagStyleAssigner.getStyle(index)
}

defineOptions({
  name: 'note-detail'
})

const router = useRouter()
const route = useRoute()
const favoriteStore = useFavoriteStore()

// 模拟笔记数据（作为备用）
const noteData = ref({
  id: 1,
  title: '春季饮品提案: 桃花酒配冰酿 超鲜!',
  date: '2026.04.26',
  time: '18:32',
  status: '研发中',
  content: `今天傍晚的光落在桌面上，像一层薄薄的金色雾。我突然觉得，生活其实没有那么急。慢慢来，`,
  coverImage: 'https://picsum.photos/800/600?random=201',
  author: '史呆芬', // 对应截图中的用户名
  authorAvatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=laoli',
  isFavorited: true,
  tags: ['清新花香', '微醺感', '低甜度', '冰酿工艺', '春季限定']
})

const loading = ref(true)
const error = ref('')

// 收藏状态持久化
const getNoteFavoriteKey = (noteId: number) => `note_favorite_${noteId}`
const loadNoteFavoriteStatus = (noteId: number): boolean => {
  const stored = localStorage.getItem(getNoteFavoriteKey(noteId))
  return stored === 'true'
}
const saveNoteFavoriteStatus = (noteId: number, isFavorited: boolean) => {
  localStorage.setItem(getNoteFavoriteKey(noteId), String(isFavorited))
}

// 从 mock 接口获取数据
const fetchNoteDetail = async () => {
  try {
    loading.value = true
    error.value = ''
    
    // 获取笔记 ID
    const noteId = route.params.id || 1001
    
    // 先获取所有笔记数据
    const response = await fetch('https://mock.presstime.cn/mock/6959bac04f1762182ebc4c64/api/notes')
    const data = await response.json()
    
    if (data.code === 200) {
      // 查找对应 ID 的笔记
      const note = data.data.notes.find((n: any) => n.id == noteId)
      
      if (note) {
        // 转换数据格式
        noteData.value = {
          id: note.id,
          title: note.title,
          date: note.publishTime.split(' ')[0],
          time: note.publishTime.split(' ')[1],
          status: note.status,
          content: note.desc,
          coverImage: note.cover,
          author: note.author,
          authorAvatar: note.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${note.author}`,
          isFavorited: favoriteStore.isFavoriteNote(note.id) || loadNoteFavoriteStatus(note.id),
          tags: note.tags
        }
      } else {
        error.value = '未找到该笔记'
      }
    } else {
      error.value = '获取数据失败'
    }
  } catch (err) {
    console.error('获取数据出错:', err)
    error.value = '网络错误，请稍后重试'
  } finally {
    loading.value = false
  }
}

// 滚动缩放逻辑
const scrollY = ref(0)
const imageScale = ref(1.05)
const isCardVisible = ref(false)

const handleScroll = () => {
  scrollY.value = window.scrollY
  imageScale.value = Math.max(1, 1.05 - scrollY.value * 0.0003)
}

const goBack = () => {
  console.log('goBack called')
  router.push('/manage?active=menu')
}
const toggleFavorite = () => { 
  noteData.value.isFavorited = !noteData.value.isFavorited 
  // 保存收藏状态到 localStorage
  saveNoteFavoriteStatus(noteData.value.id, noteData.value.isFavorited)
  if (noteData.value.isFavorited) {
    favoriteStore.addFavoriteNote(noteData.value.id)
    ElMessage.success('收藏成功')
  } else {
    favoriteStore.removeFavoriteNote(noteData.value.id)
    ElMessage.success('取消收藏')
  }
}

const imageStyle = computed(() => ({
  transform: `scale(${imageScale.value})`
}))

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  setTimeout(() => { imageScale.value = 1 }, 100)
  setTimeout(() => { isCardVisible.value = true }, 300)
  fetchNoteDetail() // 加载 mock 数据
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <div class="note-detail-container">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading">
      <div class="loading-spinner"></div>
      <p>加载中...</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="error">
      <p>{{ error }}</p>
      <button class="retry-btn" @click="fetchNoteDetail">重试</button>
    </div>

    <!-- 笔记内容 -->
    <template v-else>
      <div class="hero-image-section">
        <div class="hero-image-wrapper">
          <img 
            :src="noteData.coverImage" 
            class="hero-image"
            :style="imageStyle"
          >
          <div class="gradient-overlay"></div>
        </div>
        
        <div class="header-actions">
          <button class="floating-btn" @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
          </button>
         <button 
  class="floating-btn favorite-btn" 
  :class="{ 'active': noteData.isFavorited }"
  @click="toggleFavorite"
>
  <svg 
    width="20" height="20" viewBox="0 0 24 24"
    :fill="noteData.isFavorited ? '#b88b8d' : 'none'"
    :stroke="noteData.isFavorited ? '#b88b8d' : 'currentColor'"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
</button>
        </div>
      </div>

      <main class="content-card" :class="{ 'card-visible': isCardVisible }">
        <div class="title-section">
          <div class="status-row">
             <span class="status-tag">{{ noteData.status }}</span>
             <span class="datetime">{{ noteData.date }}</span>
          </div>
          <h1 class="note-title">{{ noteData.title }}</h1>
        </div>

        <div class="info-grid">
          <div class="info-item">
            <div class="info-dot pink-dot"></div>
            <div class="info-text">
              <span class="label">研发人</span>
              <span class="val">{{ noteData.author }}</span>
            </div>
          </div>
          <div class="info-item">
            <div class="info-dot green-dot"></div>
            <div class="info-text">
              <span class="label">时间</span>
              <span class="val">{{ noteData.time }}</span>
            </div>
          </div>
        </div>
        <div class="divider"></div>

        <div class="content-body">
          <div class="note-content">
            <p v-for="(paragraph, index) in noteData.content.split('\n\n')" :key="index">
              {{ paragraph }}
            </p>
          </div>
        </div>

        <div class="tags-section">
          <div class="tags-title">风味标签</div>
          <div class="tags-list">
            <span v-for="(tag, index) in noteData.tags" :key="index" class="tag-item"
              :class="getTagClass(tag, index)"
            >
              {{ tag }}
            </span>
          </div>
        </div>

        <div class="footer-divider">
          <span>悦享轻食光 · 研发记录</span>
        </div>
      </main>
    </template>
  </div>
</template>

<style scoped>
/* 颜色体系完全参考截图 PixPin_2026-04-26_14-09-06.jpg */
:root {
  --app-bg-green: #D9E9E1;      /* 顶部背景浅绿 */
  --app-main-mint: #A3CDBB;     /* 主色薄荷绿 */
  --app-text-black: #333333;    /* 主文字 */
  --app-text-grey: #929997;     /* 辅助文字 */
  --app-card-bg: #F7F9F8;       /* 浅灰色块背景 */
  --app-pink: #E8C1C8;          /* 按钮/标签粉色 */
  --app-pink-deep: #D0939E;     /* 深粉色 */
  --white: #FFFFFF;
}

.note-detail-container {
  min-height: 100vh;
  background-color: #F2F5F4; /* 整体背景微灰，突出白色卡片 */
  position: relative;
}

/* 沉浸式顶部 */
.hero-image-section {
  position: relative;
  height: 320px;
  width: 100%;
  overflow: hidden;
  background-color: var(--app-bg-green);
}

.hero-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.8s cubic-bezier(0.2, 0, 0.2, 1);
}

.gradient-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  background:
    radial-gradient(120% 80% at 50% 18%, rgba(255, 255, 255, 0.38) 0%, rgba(255, 255, 255, 0) 55%),
    radial-gradient(90% 70% at 50% 120%, rgba(0, 0, 0, 0.28) 0%, rgba(0, 0, 0, 0) 58%),
    linear-gradient(180deg, rgba(0, 0, 0, 0.18) 0%, rgba(0, 0, 0, 0) 40%, rgba(0, 0, 0, 0.18) 100%);
}

.gradient-overlay::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 56px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.92) 70%, #ffffff 100%);
}

/* 顶部操作 */
.header-actions {
  position: absolute;
  top: 20px;
  left: 20px;
  right: 20px;
  display: flex;
  justify-content: space-between;
  z-index: 1000;
}

.floating-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.5);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 18px;
  z-index: 10;
}

.el-icon.favorite-active {
  color: #B88B8D;
}

/* 内容卡片 */
.content-card {
  max-width: 600px;
  margin: 0 auto 0;
  position: relative;
  z-index: 10;
  background: var(--white);
  border-radius: 32px 32px 0 0;
  padding: 32px 24px;
  box-shadow: 0 -10px 40px rgba(0,0,0,0.04);
  opacity: 0;
  transform: translateY(30px);
  transition: all 0.6s ease-out;
}

.content-card.card-visible {
  opacity: 1;
  transform: translateY(0);
  background-color: #f2f5f4;
}

/* 标题与状态 */
.status-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.status-tag {
  background: #EAF4F0;
  color: var(--app-main-mint);
  padding: 4px 10px;
  border-radius: 16px;
  border: 1px solid #A3CDBB;
  font-size: 12px;
  font-weight: 600;
}

.datetime {
  font-size: 13px;
  color: var(--app-text-grey);
}

.note-title {
  font-family: "Times New Roman", Times, serif;
  font-size: 25px;
  font-weight: 600;
  color: var(--app-text-black);
  line-height: 1.4;
  margin: 0 0 24px 0;
}

/* 信息格栅 - 仿截图中的数据面板样式 */
.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 24px;
}

.info-item {
  background: rgb(255, 255, 255);
  padding: 14px 16px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid #E0E5E2;
}

.info-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.info-dot.pink-dot {
  background: #E8C1C8;
}

.info-dot.green-dot {
  background: #A3CDBB;
}

.info-text {
  display: flex;
  flex-direction: column;
}

.label {
  font-size: 11px;
  color: var(--app-text-grey);
  margin-bottom: 2px;
}

.val {
  font-size: 14px;
  color: var(--app-text-black);
  font-weight: 500;
}

.divider {
  height: 1px;
  background-color: #E0E5E2;
  margin: 24px 0;
}

/* 正文样式 */
.note-content p {
  font-size: 15px;
  line-height: 1.8;
  color: #4A4A4A;
  margin-bottom: 16px;
  white-space: pre-line;
}

/* 标签区域样式 */
.tags-section {
  margin-top: 24px;
  margin-bottom: 24px;
}

.tags-title {
  font-size: 13px;
  color: #A3CDBB;
  margin-bottom: 12px;
  font-weight: 500;
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-item {
  padding: 8px 16px;
  border-radius: 16px;
  font-size: 13px;
  font-weight: 400;
  transition: all 0.2s ease;
}

.tag-sweet-low {
  background: #FDF7F8;
  color: #D4868E;
  border: 1px solid #D4868E;
}

.tag-ice-brew {
  background: #FCF8F0;
  color: #B98F4F;
  border: 1px solid #EBD8B1;
}

.tag-spring-limited {
  background: #FDF7F5;
  color: #D4866F;
  border: 1px solid #EBD8B1;
}

.tag-fresh-floral {
  background: #E8F0EB;
  color: #7BA89A;
  border: 1px solid #A3CDBB;
}

.tag-tipsy {
  background: #F0EDF9;
  color: #9B82D7;
  border: 1px solid #9B82D7;
}

.tag-spring {
  background: #E8F5F0;
  color: #7BA89A;
  border: 1px solid #A3CDBB;
}

.footer-divider {
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px dashed #E0E5E2;
  text-align: center;
  color: #BDC3C0;
  font-size: 12px;
  letter-spacing: 1px;
}

/* 适配移动端 */
@media (max-width: 480px) {
  .hero-image-section { height: 260px; }
  .content-card { margin: 0 0 0; border-radius: 24px 24px 0 0; }
  .note-title { font-size: 19px; }
}

/* 加载状态 */
.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  color: #666;
  background-color: #F2F5F4;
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
  height: 100vh;
  color: #ff6b6b;
  text-align: center;
  padding: 0 20px;
  background-color: #F2F5F4;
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
</style>