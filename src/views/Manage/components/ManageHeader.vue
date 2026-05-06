<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { getUserInfo } from '@/utils/user'

const props = defineProps<{
  activeNav: string
}>()

const navItems = [
  { id: 'overview', label: '数据总览' },
  { id: 'table', label: '餐桌管理' },
  { id: 'menu', label: '菜单开发' }
]

const emit = defineEmits<{
  (e: 'navChange', id: string): void
}>()

const userInfo = ref({
  nickname: '我',
  avatar: ''
})

const updateUserInfo = () => {
  const savedData = localStorage.getItem('my_app_user_info')
  let nickname = '我'
  let avatar = ''
  
  if (savedData) {
    try {
      const parsed = JSON.parse(savedData)
      nickname = parsed.nickname || '我'
      avatar = parsed.avatar || ''
    } catch {
      nickname = '我'
    }
  }
  
  userInfo.value = {
    nickname,
    avatar
  }
}

const handleNavClick = (id: string) => {
  emit('navChange', id)
}

onMounted(() => {
  updateUserInfo()
  // 监听 localStorage 变化
  window.addEventListener('storage', updateUserInfo)
})

onUnmounted(() => {
  window.removeEventListener('storage', updateUserInfo)
})
</script>

<template>
  <div class="top">
    <div class="top-bar">
      <div class="user-info">
          <div class="avatar">
            <img 
              :src="userInfo.avatar || 'https://api.dicebear.com/7.x/bottts/svg?seed=' + userInfo.nickname" 
              alt="用户头像" 
              class="avatar-image" 
            />
            <div class="online-status"></div>
          </div>
        <div class="greeting">
          <div class="greeting-text">早安，{{ userInfo.nickname }}</div>
          <div class="title">悦享商家后台</div>
        </div>
      </div>
    </div>
    <div class="nav-container">
      <div class="nav-items">
        <div 
          v-for="item in navItems" 
          :key="item.id"
          :class="['nav-item', { active: activeNav === item.id }]"
          @click="handleNavClick(item.id)"
        >
          <span>{{ item.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.top {
  position: relative;
  padding: 18px 0 0;
  height: 135px;
  z-index: 100;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.top::before {
  content: '';
  position: absolute;
  inset: -10px -10px auto -10px;
  height: 160px;
  background: linear-gradient(180deg, #d6efd1 0%, rgba(190, 188, 200, 0.8) 35%, rgba(163, 205, 187, 0.4) 75%, transparent 100%);
}

.top-bar {
  display: flex;
  align-items: center;
  height: 44px;
  position: relative;
  z-index: 10;
  padding: 0 16px;
  width: 100%;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-top: 40px;
}

.avatar {
  position: relative;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  background: #fff;
}

.avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}

.online-status {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #A3CDBB;
  border: 2px solid #fff;
}

.greeting {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.greeting-text {
  color: #3a3737;
  font-size: 14px;
  font-weight: 400;
  margin-top: 5px;
}

.title {
  color: #282626;
  font-size: 20px;
  font-weight: 600;
}

.nav-container {
  margin-top: 18px;
  margin-bottom: 20px;
  position: relative;
  z-index: 20;
  width: calc(100% - 32px);
  max-width: 500px;
  margin-left: 6px;
}

.nav-items {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  height: 40px;
  position: relative;
  gap: 12px;
  padding-top: 20px;
}

.nav-item {
  text-align: center;
  font-size: 15px;
  font-weight: 500;
  color: rgba(43, 42, 42, 0.5);
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 10px;
}

.nav-item:hover {
  color: rgba(255, 255, 255, 0.8);
}

.nav-item.active {
  color: #FFFFFF;
  font-weight: 700;
  position: relative;
}

.nav-item.active span {
  position: relative;
  display: inline-block;
}
</style>