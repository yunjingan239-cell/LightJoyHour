<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter, useRoute } from 'vue-router'
import { ElIcon } from 'element-plus'
import {
  ForkSpoon,
  Setting,
  Microphone,
  Memo,
  Avatar,
  HomeFilled
} from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'
import { UserRole } from '@/types'

const router = useRouter()
const route = useRoute()
const appStore = useAppStore()
const { currentRole } = storeToRefs(appStore)

interface NavItem {
  id: string
  name: string
  icon: any
  path: string
}

const allNavItems: NavItem[] = [
  { id: 'homepage', name: '首页', icon: HomeFilled, path: '/homepage' },
  { id: 'home', name: '点餐', icon: ForkSpoon, path: '/home' },
  { id: 'guanli', name: '管理', icon: Setting, path: '/manage' },
  { id: 'ai', name: '智能', icon: Microphone, path: '/ai' },
  { id: 'info', name: '信息', icon: Memo, path: '/info' },
  { id: 'my', name: '我的', icon: Avatar, path: '/profile' }
]

/** 与「我的」页标签一致：仅商家、管理员显示「管理」入口；普通用户（CUSTOMER）隐藏 */
const showManageTab = computed(
  () =>
    currentRole.value === UserRole.MERCHANT ||
    currentRole.value === UserRole.ADMIN
)

const navItems = computed(() =>
  showManageTab.value ? allNavItems : allNavItems.filter((i) => i.id !== 'guanli')
)

const hiddenPaths = [
  '/info/publish',
  '/orders',
  '/orders/',
  '/orders-detail',
  '/dish/'
]

/** 完全由当前路由推导，避免守卫拦截后 path 未变但底栏被乐观更新错位 */
const activeTab = computed(() => {
  const path = route.path
  if (path === '/' || path === '/homepage') return 'homepage'
  if (path === '/home') return 'home'
  if (path === '/manage') return 'guanli'
  if (path === '/ai') return 'ai'
  if (path === '/info') return 'info'
  if (path === '/profile') return 'my'
  return ''
})

const isVisible = computed(() => {
  const path = route.path
  return !hiddenPaths.some(
    (hiddenPath) => path === hiddenPath || path.startsWith(hiddenPath)
  )
})

const handleNavClick = (item: NavItem) => {
  router.push(item.path)
}
</script>

<template>
  <div v-if="isVisible" class="bottom-navigation">
    <div 
      class="nav-slider" 
      :style="{
        width: `${100 / navItems.length}%`,
        left: `${Math.max(0, navItems.findIndex(i => i.id === activeTab)) * (100 / navItems.length)}%`
      }"
    >
      <div class="slider-pill"></div>
    </div>

    <div 
      v-for="item in navItems" 
      :key="item.id"
      class="nav-item"
      :class="{ active: activeTab === item.id }"
      @click="handleNavClick(item)"
    >
      <div class="icon-wrapper">
        <ElIcon :size="20" class="nav-icon">
          <component :is="item.icon" />
        </ElIcon>
      </div>
      <span class="nav-text">{{ item.name }}</span>
    </div>
  </div>
</template>

<style scoped>
.bottom-navigation {
  position: absolute; /* 修改为 absolute，相对于父容器 .app 定位 */
  left: 0;
  right: 0;
  bottom: 0;
  height: 68px;
  background: #ffffff; /* 确保背景不透明 */
  border-top: 1px solid rgba(0, 0, 0, 0.05);
  box-shadow: 0 -2px 15px rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  padding: 0;
  padding-bottom: env(safe-area-inset-bottom);
  z-index: 100;
  transition: all 0.3s ease;
  border-top-left-radius: 10px;
  border-top-right-radius: 10px;
}

.nav-slider {
  position: absolute;
  top: 6px;
  bottom: calc(6px + env(safe-area-inset-bottom));
  transition: left 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  pointer-events: none;
  display: flex;
  justify-content: center;
  z-index: 0;
}

.slider-pill {
  width: 90%;
  height: 100%;
  background: #7FB8A3;
  opacity: 0.15;
  border-radius: 16px;
  box-shadow: none;
  margin: 0 auto;
}

.nav-item {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0;
  cursor: pointer;
  z-index: 1;
  height: 100%;
  transition: all 0.3s ease;
  color: #8b8e94;
}

.icon-wrapper {
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-icon {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.nav-item.active {
  color: #7FB8A3 !important;
}

.nav-item.active .nav-icon {
  transform: translateY(-2px) scale(1.1);
}

.nav-text {
  font-size: 11px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.nav-item.active .nav-text {
  font-weight: 700;
}

.bottom-navigation {
  --primary: #7FB8A3;
}
</style>