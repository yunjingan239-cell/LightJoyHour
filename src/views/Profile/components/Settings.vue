<script setup lang="ts">
import { useRouter } from 'vue-router'
import {
  ArrowRight,
  User,
  Bell,
  Lock,
  Delete,
  InfoFilled,
  Moon,
  Warning
} from '@element-plus/icons-vue'
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import BackIcon from '@/components/BackIcon.vue'
import { useAppStore } from '@/stores/app'

const router = useRouter()
const appStore = useAppStore()
const showLogoutDialog = ref(false)
const isPageVisible = ref(false)
const isLoading = ref(true)

onMounted(() => {
  setTimeout(() => {
    isLoading.value = false
    isPageVisible.value = true
  }, 300)
})

interface SettingItem {
  id: string
  icon: any
  title: string
  subtitle?: string
  value?: string
  showArrow?: boolean
}

interface SettingGroup {
  items: SettingItem[]
}

const settingsGroups: SettingGroup[] = [
  {
    items: [
      { id: 'profile', icon: User, title: '个人资料修改', subtitle: '头像、姓名与手机号' },
      { id: 'notice', icon: Bell, title: '消息通知', subtitle: '接收订单动态与活动通知' },
      { id: 'security', icon: Lock, title: '账户与安全', subtitle: '登录密码设置与账号注销' }
    ]
  },
  {
    items: [
      { id: 'theme', icon: Moon, title: '切换主题', value: '浅色模式', showArrow: false },
      { id: 'cache', icon: Delete, title: '清除本地缓存', value: '14.2 MB', showArrow: false },
      { id: 'about', icon: InfoFilled, title: '关于我们', value: '版本 V1.8.0', showArrow: false }
    ]
  }
]

const goBack = () => router.back()

const handleItemClick = (id: string) => {
  if (id === 'profile') {
    router.push('/profile/edit')
  } else if (id === 'notice') {
    router.push('/notifications')
  } else if (id === 'security') {
    router.push('/account-security')
  }
}

const handleLogout = () => {
  showLogoutDialog.value = true
}

const confirmLogout = () => {
  // 使用appStore的logout方法完成退出
  appStore.logout()
  
  // 清除其他相关数据
  localStorage.removeItem('allMessages')
  localStorage.removeItem('userToken')
  localStorage.removeItem('localNotes')
  localStorage.removeItem('favorite_dishes')
  localStorage.removeItem('favorite_notes')
  sessionStorage.clear()

  showLogoutDialog.value = false
  ElMessage({
    message: '已安全退出登录',
    type: 'success',
    duration: 1500
  })

  setTimeout(() => {
    router.push('/homepage')
  }, 500)
}
</script>

<template>
  <div>
    <transition name="fade">
      <div v-if="isLoading" class="loading-overlay">
        <div class="loader"></div>
        <p class="loading-text">加载中...</p>
      </div>
    </transition>

    <transition name="page-fade" appear>
      <div v-if="isPageVisible" class="account-settings">
        <div class="header">
          <div class="back-btn" @click="goBack">
            <BackIcon style="color: #ffffff" />
          </div>
          <h1 class="title">账户设置</h1>
          <div class="header-right-placeholder"></div>
        </div>

        <div class="content">
          <div v-for="(group, gIndex) in settingsGroups" :key="gIndex" class="settings-group">
            <div v-for="item in group.items" :key="item.id" class="settings-item" @click="handleItemClick(item.id)">

              <div class="item-left">
                <div class="icon-wrapper">
                  <el-icon class="item-icon">
                    <component :is="item.icon" />
                  </el-icon>
                </div>
                <div class="item-text">
                  <div class="item-title">{{ item.title }}</div>
                  <div v-if="item.subtitle" class="item-subtitle">{{ item.subtitle }}</div>
                </div>
              </div>

              <div class="item-right">
                <span v-if="item.value" class="item-value">{{ item.value }}</span>
                <el-icon v-if="item.showArrow !== false" class="arrow-icon">
                  <ArrowRight />
                </el-icon>
              </div>

            </div>
          </div>

          <div class="logout-section">
            <button class="logout-btn" @click="handleLogout">
              退出当前账号
            </button>
          </div>

          <transition name="dialog-fade">
            <div v-if="showLogoutDialog" class="dialog-overlay" @click="showLogoutDialog = false">
              <div class="dialog-content" @click.stop>
                <div class="dialog-icon">
                  <el-icon>
                    <Warning />
                  </el-icon>
                </div>
                <h3 class="dialog-title">确认退出登录？</h3>
                <p class="dialog-desc">退出后将返回主页面，部分功能需要重新登录后才能使用。</p>
                <div class="dialog-footer">
                  <button class="dialog-btn cancel-btn" @click="showLogoutDialog = false">取消</button>
                  <button class="dialog-btn confirm-btn" @click="confirmLogout">确认退出</button>
                </div>
              </div>
            </div>
          </transition>

          <div class="bottom-safe-area"></div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.page-fade-enter-active {
  transition: opacity 0.6s ease, transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.page-fade-enter-from {
  opacity: 0;
  transform: translateY(15px); /* 轻微上浮位移 */
}

@keyframes moduleExpand {
  0% {
    opacity: 0;
    transform: translateY(25px) scale(0.97);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.content .settings-group:nth-child(1) {
  animation: moduleExpand 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) both;
  animation-delay: 0.05s;
}

.content .settings-group:nth-child(2) {
  animation: moduleExpand 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) both;
  animation-delay: 0.15s;
}

.content .logout-section {
  animation: moduleExpand 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) both;
  animation-delay: 0.25s;
}

.dialog-fade-enter-active,
.dialog-fade-leave-active {
  transition: opacity 0.3s ease;
}
.dialog-fade-enter-active .dialog-content,
.dialog-fade-leave-active .dialog-content {
  transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.dialog-fade-enter-from,
.dialog-fade-leave-to {
  opacity: 0;
}
.dialog-fade-enter-from .dialog-content,
.dialog-fade-leave-to .dialog-content {
  transform: scale(0.95) translateY(10px);
}

.fade-leave-active {
  transition: opacity 0.5s ease;
}
.fade-leave-to {
  opacity: 0;
}

.loading-overlay {
  position: fixed;
  inset: 0;
  background-color: #ffffff;
  z-index: 2000;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.loader {
  width: 40px;
  height: 40px;
  border: 4px solid #F4F9F7;
  border-top: 4px solid #A3CDBB;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.loading-text {
  margin-top: 16px;
  color: #928DA8;
  font-size: 14px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.account-settings {
  min-height: 100vh;
  background-color: #F4F9F7;
  color: #2d3748;
}

.header {
  position: sticky;
  top: 0;
  display: flex;
  align-items: center;
  height: 64px;
  padding: 0 16px;
  background: linear-gradient(135deg, #A3CDBB 0%, #B4E6CF 100%);
  z-index: 10;
  box-shadow: 0 4px 12px rgba(163, 205, 187, 0.2);
}

.back-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
}

.back-btn:active {
  transform: scale(0.85);
  background-color: rgba(255, 255, 255, 0.4);
}

.title {
  flex: 1;
  text-align: center;
  font-size: 19px;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: 1px;
}

.header-right-placeholder {
  width: 36px;
}

.content {
  padding: 16px;
  padding-bottom: 20px;
}

.settings-group {
  background-color: #ffffff;
  margin-bottom: 16px;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(163, 205, 187, 0.08);
}

.settings-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 20px;
  border-bottom: 1px solid #f1f5f9;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.settings-item:last-child {
  border-bottom: none;
}

.settings-item:active {
  background-color: #F4F9F7;
  transform: scale(0.98);
}

.item-left {
  display: flex;
  align-items: center;
}

.icon-wrapper {
  width: 44px;
  height: 44px;
  background-color: #F4F9F7;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  flex-shrink: 0;
}

.item-icon {
  font-size: 22px;
  color: #928DA8;
}

.item-text {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.item-title {
  font-size: 16px;
  font-weight: 600;
  color: #2d3748;
}

.item-subtitle {
  font-size: 13px;
  color: #94a3b8;
  margin-top: 4px;
}

.item-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.item-value {
  font-size: 14px;
  font-weight: 500;
  color: #94a3b8;
}

.arrow-icon {
  font-size: 16px;
  color: #cbd5e1;
}

.logout-btn {
  width: 100%;
  height: 52px;
  background-color: #ffffff;
  border: 1.5px solid rgba(184, 139, 141, 0.15);
  color: #B88B8D;
  border-radius: 18px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 10px;
}

.logout-btn:active {
  transform: scale(0.96);
  background-color: rgba(184, 139, 141, 0.05);
}

.dialog-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(5px);
}

.dialog-content {
  width: 80%;
  max-width: 310px;
  background-color: #ffffff;
  border-radius: 28px;
  padding: 30px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.dialog-icon {
  width: 56px;
  height: 56px;
  background-color: rgba(184, 139, 141, 0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
  color: #B88B8D;
  font-size: 28px;
}

.dialog-title {
  font-size: 18px;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 8px;
}

.dialog-desc {
  font-size: 14px;
  color: #64748b;
  text-align: center;
  line-height: 1.5;
  margin-bottom: 24px;
}

.dialog-footer {
  display: flex;
  gap: 12px;
  width: 100%;
}

.dialog-btn {
  flex: 1;
  height: 46px;
  border-radius: 14px;
  border: none;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.cancel-btn {
  background-color: #f1f5f9;
  color: #64748b;
}

.confirm-btn {
  background-color: #B88B8D;
  color: #ffffff;
}

.bottom-safe-area {
  height: 40px;
}
</style>