<script setup lang="ts">
import { ref, onMounted, onActivated, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  Calendar, Star, TrendCharts, Ticket, Setting, Location, QuestionFilled, Shop, InfoFilled, Check, List, Reading,
  ArrowRight, Wallet, Box, Van, ChatDotSquare, RefreshLeft, UserFilled, CreditCard, Document
} from '@element-plus/icons-vue'
import { useOrderStore } from '@/stores/order'
import { useAppStore } from '@/stores/app'
import { UserRole } from '@/types'
import { getUserInfo } from '@/api/move/profile'

const router = useRouter()
const orderStore = useOrderStore()
const appStore = useAppStore()

const userInfo = ref({
  nickname: '悦享小达人',
  level: '用户',
  checkInDays: 7,
  weightLoss: 2.3,
  avatar: '',
  phone: '',
  gender: ''
})

const currentLevel = computed(() => {
  switch (appStore.currentRole) {
    case UserRole.MERCHANT:
      return '商家'
    case UserRole.ADMIN:
      return '管理员'
    case UserRole.Guest:
      return '游客'
    default:
      return '用户'
  }
})

const loadUserInfo = async () => {
  const savedData = localStorage.getItem('my_app_user_info')
  if (savedData) {
    try {
      const parsed = JSON.parse(savedData)
      userInfo.value.nickname = parsed.nickname || userInfo.value.nickname
      userInfo.value.avatar = parsed.avatar || ''
    } catch (e) {
      console.error('解析本地用户信息失败:', e)
    }
  }
  
  try {
    const response = await getUserInfo()
    if (response && response.data) {
      // 优先保留本地已有的头像（如果本地没有，才用后端的）
      const finalNickname = response.data.nickname || userInfo.value.nickname
      const finalAvatar = userInfo.value.avatar || response.data.avatar || ''
      const finalPhone = response.data.phone || userInfo.value.phone
      const finalGender = response.data.genderText || userInfo.value.gender

      userInfo.value = {
        ...userInfo.value,
        nickname: finalNickname,
        avatar: finalAvatar,
        phone: finalPhone,
        gender: finalGender
      }
      
      // 同步回本地存储，确保一致性
      localStorage.setItem('my_app_user_info', JSON.stringify({
        nickname: finalNickname,
        avatar: finalAvatar,
        phone: finalPhone,
        gender: finalGender
      }))
    }
  } catch (error) {
    console.error('获取用户信息失败:', error)
  }
}

onMounted(() => {
  loadUserInfo()
  // 监听用户信息更新事件
  window.addEventListener('user-info-updated', (event: any) => {
    if (event.detail) {
      userInfo.value.nickname = event.detail.nickname || userInfo.value.nickname
      userInfo.value.avatar = event.detail.avatar || userInfo.value.avatar
    }
  })
  // 监听 storage 事件
  window.addEventListener('storage', (event) => {
    if (event.key === 'my_app_user_info' && event.newValue) {
      const parsed = JSON.parse(event.newValue)
      userInfo.value.nickname = parsed.nickname || userInfo.value.nickname
      userInfo.value.avatar = parsed.avatar || userInfo.value.avatar
    }
  })
})

onActivated(loadUserInfo)

const orderStats = computed(() => {
  const allOrders = orderStore.orders || []
  const unpaidCount = allOrders.filter((o: any) => o.status === 'unpaid').length
  const paidCount = allOrders.filter((o: any) => o.status === 'paid').length
  const completedCount = allOrders.filter((o: any) => o.status === 'completed').length

  return [
    { label: '全部', count: allOrders.length, icon: Wallet, status: 'all', color: '#9ca3af' },   // 灰色
    { label: '未付款', count: unpaidCount, icon: Wallet, status: 'unpaid', color: '#9ca3af' }, // 灰色
    { label: '已付款', count: paidCount, icon: Check, status: 'paid', color: '#9ca3af' },     // 灰色
    { label: '已完成', count: completedCount, icon: Check, status: 'completed', color: '#9ca3af' } // 灰色
  ]
})

const coreFeatures = [
  { id: 1, title: '我的收藏', sub: '收藏食谱', icon: Star, color: '#B88B8D', path: '/favorites' }, // 暖豆沙粉
  { id: 2, title: '个性设置', sub: '个人偏好', icon: Setting, color: '#928DA8', path: '/settings' }, // 冷烟紫
  { id: 3, title: '优惠券', sub: '专属福利', icon: Ticket, color: '#BAA382', path: '/coupons' },   // 暖砂/香槟色
  { id: 4, title: '联系商家', sub: '客服咨询', icon: Location, color: '#A3CDBB', path: '/contact' }  // 莫兰迪绿
]

const navigateWithLoading = (path: string) => {
  router.push(path)
}

const goToOrder = (status: string) => {
  navigateWithLoading(`/orders?status=${status}`)
}

const handleLogout = () => {
  // 退出登录逻辑
}
</script>

<template>
  <div class="profile-page">
    <div class="user-card">
      <div class="card-header">
        <div class="header-left">
          <el-avatar :size="64" :src="userInfo.avatar || '/logo.png'" class="index-custom-avatar">
            <el-icon :size="35" color="#FFFFFF">
              <UserFilled />
            </el-icon>
          </el-avatar>

          <div class="user-info">
            <div class="name-row">
              <span class="nickname">{{ userInfo.nickname }}</span>
              <el-tag size="small" effect="dark" round class="member-tag">
                {{ currentLevel }}
              </el-tag>
            </div>
            <div class="health-data">
              来到轻食光的第14天
            </div>
          </div>
        </div>
        <el-button link :icon="Setting" class="setting-btn" @click="navigateWithLoading('/personal-info')" />
      </div>
    </div>

    <el-card class="order-status-card" shadow="never">
      <template #header>
        <div class="card-header-flex" @click="goToOrder('all')">
          <span>我的订单</span>
          <el-link underline="never" type="info">查看全部 <el-icon>
              <ArrowRight />
            </el-icon></el-link>
        </div>
      </template>
      <el-row justify="space-around">
        <el-col v-for="item in orderStats" :key="item.label" :span="4" class="status-col"
          @click="goToOrder(item.status)">
          <el-badge :value="item.count" :hidden="item.count === 0" class="status-badge">
            <el-icon :size="24" :color="item.color">
              <List v-if="item.status === 'all'" />
              <Wallet v-else-if="item.status === 'unpaid'" />
              <CreditCard v-else-if="item.status === 'paid'" />
              <Document v-else-if="item.status === 'completed'" />
              <UserFilled v-else />
            </el-icon>
          </el-badge>
          <span class="label">{{ item.label }}</span>
        </el-col>
      </el-row>
    </el-card>

    <div class="section-title">核心服务</div>
    <el-row :gutter="12" class="features-row">
      <el-col v-for="item in coreFeatures" :key="item.id" :span="12">
        <el-card shadow="never" class="feature-card" @click="navigateWithLoading(item.path)">
          <div class="feature-content">
            <div class="icon-box" :style="{ backgroundColor: item.color + '15' }">
              <el-icon :size="20" :color="item.color">
                <Star v-if="item.id === 1" />
                <Setting v-else-if="item.id === 2" />
                <Ticket v-else-if="item.id === 3" />
                <Location v-else-if="item.id === 4" />
                <UserFilled v-else />
              </el-icon>
            </div>
            <div class="text-box">
              <div class="main-title">{{ item.title }}</div>
              <div class="sub-title">{{ item.sub }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <div class="menu-group">
      <div class="menu-cell" @click="navigateWithLoading('/open-shop')">
        <div class="cell-left">
          <el-icon class="cell-icon" style="color: #5B8FF9;">
            <Shop />
          </el-icon>
          <span>我要开店</span>
        </div>
        <el-icon class="cell-arrow">
          <ArrowRight />
        </el-icon>
      </div>
      <div class="menu-cell" @click="navigateWithLoading('/about')">
        <div class="cell-left">
          <el-icon class="cell-icon" style="color: #F6BD16;">
            <InfoFilled />
          </el-icon>
          <span>关于我们</span>
        </div>
        <el-icon class="cell-arrow">
          <ArrowRight />
        </el-icon>
      </div>
      <div class="menu-cell" @click="navigateWithLoading('/help')">
        <div class="cell-left">
          <el-icon class="cell-icon" style="color: #5AD8A6;">
            <QuestionFilled />
          </el-icon>
          <span>帮助与反馈</span>
        </div>
        <el-icon class="cell-arrow">
          <ArrowRight />
        </el-icon>
      </div>
      <div class="menu-cell" @click="navigateWithLoading('/terms')">
        <div class="cell-left">
          <el-icon class="cell-icon" style="color: #6DC8EC;">
            <Reading />
          </el-icon>
          <span>服务与协议</span>
        </div>
        <el-icon class="cell-arrow">
          <ArrowRight />
        </el-icon>
      </div>
    </div>

    <div class="footer-info">
      <div class="version-text">Version 1.0.2</div>
      <div class="bottom-safe-area"></div>
    </div>
  </div>
</template>

<style scoped>
.profile-page {
  background-color: #F4F9F7;
  padding: 16px;
  padding-bottom: 20px;
  box-sizing: border-box;
}

.user-card {
  background: #FFFFFF;
  border-radius: 20px;
  padding: 24px 20px;
  color: #333333;
  margin-bottom: 16px;
  box-shadow: 0 8px 16px rgba(163, 205, 187, 0.15);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.index-custom-avatar {
  background-color: var(--tw-ring-offset-color) !important;
  border: 2px solid rgba(141, 168, 147, 0.3);
}

.user-info .nickname {
  font-size: 20px;
  font-weight: bold;
  color: #333333;
}

.member-tag {
  margin-left: 8px;
  margin-top: -5px;
  background-color: rgba(146, 141, 168, 0.1) !important;
  border: 1px solid rgba(146, 141, 168, 0.3);
  color: #928DA8 !important;
}

.health-data {
  font-size: 14px;
  margin-top: 8px;
  color: #cba3a5;
}

.highlight {
  font-weight: bold;
  font-size: 14px;
  color: #cfa6a9;
}

.setting-btn {
  color: #666666 !important;
  font-size: 24px;
}

.order-status-card {
  border-radius: 16px;
  margin-bottom: 24px;
  border: none;
  background-color: #ffffff;
}

.card-header-flex {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
}

.status-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.status-badge {
  margin-bottom: 8px;
}

:deep(.el-badge__content) {
  background-color: #B88B8D !important;
  border: 1px solid #fff;
}

.status-col:hover {
  transform: translateY(-2px);
}

.status-col:hover .el-icon {
  color: #a9a2c4 !important;
}

.status-col .label {
  font-size: 12px;
  color: #606266;
  transition: color 0.3s ease;
}

.status-col:hover .label {
  color: #a9a2c4;
  font-weight: 600;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 16px;
  color: #303133;
}

.features-row {
  margin-bottom: 24px;
}

.feature-card {
  border-radius: 12px;
  border: none;
  cursor: pointer;
  margin-bottom: 12px;
}

.feature-card :deep(.el-card__body) {
  padding: 16px 12px;
}

.feature-content {
  display: flex;
  align-items: center;
}

.icon-box {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
}

.main-title {
  font-size: 14px;
  font-weight: bold;
  color: #303133;
}

.sub-title {
  font-size: 11px;
  color: #909399;
  margin-top: 2px;
}

.menu-group {
  background: white;
  border-radius: 16px;
  overflow: hidden;
}

.menu-cell {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f0f2f5;
  cursor: pointer;
}

.menu-cell:last-child {
  border-bottom: none;
}

.cell-left {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: #303133;
}

.cell-icon {
  color: #909399;
  font-size: 18px;
}

.cell-arrow {
  color: #C0C4CC;
}

.footer-info {
  text-align: center;
  margin-top: 32px;
}

.bottom-safe-area {
  height: 80px;
  width: 100%;
}

.version-text {
  font-size: 11px;
  color: #C0C4CC;
  margin-top: 8px;
}
</style>