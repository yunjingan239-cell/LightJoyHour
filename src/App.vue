<template>
  <div class="app-container">
    <div class="app">
      <div class="page-content" :class="{ 'with-nav': !isCheckoutPage }">
        <router-view v-slot="{ Component, route }">
          <transition :name="route.name === 'find' || route.name === 'EditDish' ? 'noop' : 'page'" mode="out-in">
            <keep-alive :include="['home', 'ai', 'info', 'profile', 'manage']">
              <component :is="Component" />
            </keep-alive>
          </transition>
        </router-view>
      </div>
      <BottomNavigation v-if="!isCheckoutPage" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import BottomNavigation from "@/components/BottomNavigation.vue"

const route = useRoute()

const isCheckoutPage = computed(() => {
  // 结账和订单相关页面
  const checkoutPages = [
    '/checkout',
    '/orders-detail', 
    '/find'
  ]
  
  // 管理相关页面
  const managePages = [
    '/manage/add-note',
    '/manage/add-dish',
    '/manage/edit-dish'
  ]
  
  // 个人资料相关页面
  const profilePages = [
    '/personal-info',
    '/profile/edit',
    '/notifications',
    '/account-security',
    '/settings'
  ]
  
  // 服务相关页面
  const servicePages = [
    '/meal-plan',
    '/health-report',
    '/favorites',
    '/coupons',
    '/contact'
  ]
  
  // 更多相关页面
  const morePages = [
    '/open-shop',
    '/about',
    '/help',
    '/terms',
    '/info/system-news'
  ]
  
  const allPaths = [
    ...checkoutPages,
    ...managePages,
    ...profilePages,
    ...servicePages,
    ...morePages
  ]
  
  // 检查当前路径是否匹配
  return allPaths.includes(route.path) || 
         route.path.startsWith('/orders/') || 
         route.path.startsWith('/manage/note/') ||
         route.path.startsWith('/manage/edit-dish')
})
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  width: 100vw;
  background-color: #f0f2f5; /* PC端背景色 */
  display: flex;
  justify-content: center;
  align-items: flex-start;
  overflow-x: hidden;
}

.app {
  height: 100vh;
  width: 100%;
  max-width: 500px; /* 限制手机尺寸的最大宽度 */
  margin: 0 auto;
  padding: 0;
  box-sizing: border-box;
  background-color: #fff;
  position: relative;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.1); /* 添加阴影效果 */
  overflow: hidden; /* 关键：防止内容溢出容器，确保子元素 absolute 定位正确 */
  display: flex;
  flex-direction: column;
}

.page-content {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch; /* 优化移动端滚动体验 */
  position: relative;
  display: flex;
  flex-direction: column;
}

.page-content.with-nav {
  padding-bottom: 68px; /* 预留导航栏高度，防止内容被遮挡 */
  background-color: #f4f9f7;
}

/* 适配手机端，当屏幕宽度小于 500px 时，铺满全屏 */
@media screen and (max-width: 500px) {
  .app-container {
    background-color: transparent;
  }
  .app {
    max-width: 100%;
    box-shadow: none;
  }
}

/* 无动画占位（搜索页等）：避免 scale 变换参与布局导致观感异常 */
.noop-enter-active,
.noop-leave-active {
  transition: none;
}

.page-enter-active,
.page-leave-active {
  transition: all 0.3s ease-out;
}

.page-enter-from {
  opacity: 0;
  transform: scale(0.96);
}

.page-enter-to {
  opacity: 1;
  transform: scale(1);
}

.page-leave-from {
  opacity: 1;
  transform: scale(1);
}

.page-leave-to {
  opacity: 0;
  transform: scale(1);
}
</style>