<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import BackIcon from '@/components/BackIcon.vue'

const router = useRouter()
const isLoaded = ref(false)

// 通知设置项数据
const notificationSettings = ref([
  { id: 'order', title: '订单状态通知', subtitle: '订单接单、出餐、配送进度更新', enabled: true, group: '基础通知' },
  { id: 'sms', title: '短信提醒助手', subtitle: '骑手接单与到达后发送手机短信通知', enabled: true, group: '基础通知' },
  { id: 'coupon', title: '优惠券即将过期提醒', subtitle: '账户内优惠资产过期前3天消息提醒', enabled: false, group: '账户与优惠' },
  { id: 'marketing', title: '营销与品牌活动推送', subtitle: '获取最新活动推文与个性化打折信息', enabled: false, group: '账户与优惠' },
  { id: 'system', title: '系统服务状态公告', subtitle: '系统升级、停机维护等重要应用内通知', enabled: true, group: '系统与维护' }
])

const toggleSwitch = (id: string) => {
  const setting = notificationSettings.value.find(item => item.id === id)
  if (setting) setting.enabled = !setting.enabled
}

const goBack = () => router.back()

onMounted(() => {
  setTimeout(() => {
    isLoaded.value = true
  }, 100)
})

// 分组计算
const groupedSettings = {
  'BASE': notificationSettings.value.filter(s => s.group === '基础通知'),
  'OFFERS': notificationSettings.value.filter(s => s.group === '账户与优惠'),
  'SYSTEM': notificationSettings.value.filter(s => s.group === '系统与维护')
}
</script>

<template>
  <div class="notification-page">
    <div class="header">
      <div class="back-btn" @click="goBack">
        <BackIcon style="color: #607d8b" />
      </div>
      <h1 class="title">消息通知</h1>
      <div class="header-right"></div>
    </div>

    <transition name="soft-float" appear>
      <div v-if="isLoaded" class="settings-container">

        <div v-for="(items, groupName) in groupedSettings" :key="groupName" class="group-section">
          <div class="group-label">{{ groupName }}</div>

          <div class="card">
            <div v-for="item in items" :key="item.id" class="setting-row">
              <div class="item-body">
                <div class="item-title">{{ item.title }}</div>
                <div class="item-subtitle">{{ item.subtitle }}</div>
              </div>

              <div class="soft-switch" :class="{ active: item.enabled }" @click="toggleSwitch(item.id)">
                <div class="switch-glow"></div>
                <div class="thumb"></div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </transition>

    <div class="bg-decoration"></div>
  </div>
</template>

<style scoped>
.soft-float-enter-active {
  transition: all 0.8s cubic-bezier(0.22, 1, 0.36, 1);
}

.soft-float-enter-from {
  opacity: 0;
  transform: translateY(30px) scale(0.98);
}

.notification-page {
  min-height: 100vh;
  background-color: #f0f5f3;
  position: relative;
  overflow-x: hidden;
}

.header {
  position: sticky;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
  padding: 0 20px;
  background: linear-gradient(135deg, #A3CDBB 0%, #B4E6CF 100%);
  backdrop-filter: blur(20px);
  z-index: 100;
}

.back-btn {
  width: 40px;
  height: 40px;
  background: #fff;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(163, 205, 187, 0.12);
  cursor: pointer;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.back-btn:active {
  transform: scale(0.85);
}

.title {
  font-size: 18px;
  font-weight: 700;
  color: #2C3E50;
  margin: 0;
}

.header-right {
  width: 40px;
}

/* 3. 卡片与布局 */
.settings-container {
  padding: 16px 20px 40px;
}

.group-section {
  margin-bottom: 24px;
}

.group-label {
  font-size: 11px;
  font-weight: 800;
  color: #A3CDBB;
  letter-spacing: 2px;
  margin-bottom: 12px;
  margin-left: 8px;
  opacity: 0.8;
}

.card {
  background: #ffffff;
  border-radius: 24px;
  padding: 8px;
  box-shadow: 0 10px 30px rgba(163, 205, 187, 0.08);
}

.setting-row {
  display: flex;
  align-items: center;
  padding: 16px;
  border-radius: 18px;
  transition: background 0.3s ease;
}

.item-body {
  flex: 1;
  margin-right: 12px;
}

.item-title {
  font-size: 16px;
  font-weight: 600;
  color: #2C3E50;
  margin-bottom: 4px;
}

.item-subtitle {
  font-size: 12px;
  color: #94A3B8;
  line-height: 1.4;
}

/* 4. 核心：软糯手感开关实现 */
.soft-switch {
  width: 54px;
  height: 32px;
  background-color: #EDF2F0;
  border-radius: 16px;
  position: relative;
  cursor: pointer;
  transition: background-color 0.4s cubic-bezier(0.22, 1, 0.36, 1);
  flex-shrink: 0;
}

/* 开启状态的粉色豆沙感 */
.soft-switch.active {
  background-color: #C49BB1;
}

.thumb {
  position: absolute;
  top: 4px;
  left: 4px;
  width: 24px;
  height: 24px;
  background: white;
  border-radius: 50%;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08);
  /* 使用自定义贝塞尔实现回弹感 */
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.soft-switch.active .thumb {
  transform: translateX(22px);
}

/* 模拟发光点，增加质感 */
.switch-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: 16px;
  opacity: 0;
  transition: opacity 0.4s;
  background: radial-gradient(circle at center, rgba(255, 255, 255, 0.2) 0%, transparent 80%);
}

.soft-switch.active .switch-glow {
  opacity: 1;
}

/* 背景装饰球 */
.bg-decoration {
  position: fixed;
  width: 200px;
  height: 200px;
  background: radial-gradient(circle, rgba(163, 205, 187, 0.1) 0%, transparent 70%);
  top: -50px;
  right: -50px;
  z-index: -1;
}
</style>