<script setup lang="ts">
import { ref, markRaw } from 'vue'
import { useRouter } from 'vue-router'
import { ElIcon } from 'element-plus'
import { ArrowRight, ChatDotRound, Phone } from '@element-plus/icons-vue'
import BackIcon from '@/components/BackIcon.vue'

const router = useRouter()

const securityScore = ref(92)

const loginMethods = ref([
  {
    id: 'wechat',
    icon: markRaw(ChatDotRound),
    name: '微信快捷登录',
    desc: '当前使用微信号：Alex_C***',
    status: '当前使用',
    statusType: 'active'
  },
  {
    id: 'phone',
    icon: markRaw(Phone),
    name: '手机号绑定',
    desc: '已绑定：138****8888',
    status: '',
    statusType: ''
  }
])

const securityControls = ref([
  {
    id: 'payment',
    title: '微信免密支付金额设置',
    subtitle: '当前额度：¥50.00 / 每笔',
    enabled: false,
    showArrow: true
  },
  {
    id: 'device',
    title: '登录设备管理',
    subtitle: '当前在线设备：1台 (iPhone 14 Pro)',
    enabled: false,
    showArrow: true
  }
])

const goBack = () => router.back()

const circumference = 2 * Math.PI * 60
const strokeDasharray = `${(securityScore.value / 100) * circumference} ${circumference}`
const strokeDashoffset = 0
</script>

<template>
  <div class="account-security-page">

    <div class="header">
      <div class="back-btn" @click="goBack">
        <BackIcon style="color: #ffffff;" />
      </div>
      <h1 class="title">账户与安全</h1>
    </div>

    <div class="score-card-wrapper">
      <div class="score-card">
        <div class="score-circle">
          <svg viewBox="0 0 140 140" class="circle-svg">
            <circle cx="70" cy="70" r="60" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="8" />
            <circle cx="70" cy="70" r="60" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round"
              :stroke-dasharray="strokeDasharray" :stroke-dashoffset="strokeDashoffset" transform="rotate(-90 70 70)"
              class="progress-circle" />
          </svg>
          <div class="score-text">{{ securityScore }}</div>
        </div>
        <div class="score-info">
          <div class="score-title status-badge">
            账户安全评分优秀
          </div>
          <div class="score-desc">您的账户保护措施非常完善，请继续保持</div>
        </div>
      </div>
    </div>

    <div class="list-title-tag">登录方式 / LOGIN</div>

    <div class="security-group">
      <div class="group-content">
        <div v-for="method in loginMethods" :key="method.id" class="method-item">
          <div class="method-icon" :class="method.id">
            <ElIcon>
              <component :is="method.icon" />
            </ElIcon>
          </div>
          <div class="method-info">
            <div class="method-name">{{ method.name }}</div>
            <div class="method-desc">{{ method.desc }}</div>
          </div>
          <div class="method-status">
            <span v-if="method.status" class="status-tag" :class="method.statusType">
              {{ method.status }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="security-group">
      <div class="group-content">
        <div v-for="control in securityControls" :key="control.id" class="control-item">
          <div class="control-info">
            <div class="control-title">{{ control.title }}</div>
            <div class="control-subtitle">{{ control.subtitle }}</div>
          </div>
          <div class="control-action">
          </div>
        </div>
      </div>
    </div>

    <div class="bottom-safe-area"></div>
  </div>
</template>

<style scoped>
.account-security-page {
  height: 100vh;
  background-color: #F4F9F7;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

/* ================= 头部导航栏 (莫兰迪绿) ================= */
.header {
  position: sticky;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 64px;
  padding: 0 16px;
  background-color: #A3CDBB;
  z-index: 10;
  flex-shrink: 0;
}

.back-btn {
  position: absolute;
  left: 16px;
  width: 36px;
  height: 36px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(4px);
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.back-btn:active {
  transform: scale(0.92);
  background-color: rgba(255, 255, 255, 0.35);
}

.back-btn :deep(.back-icon),
.back-btn :deep(svg) {
  font-size: 18px;
  fill: currentColor;
}

.title {
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
  letter-spacing: 1px;
}

/* ================= 大圆角悬浮卡片 (核心调整部分) ================= */
.score-card-wrapper {
  padding: 20px 20px 32px;
  /* 控制卡片外侧的留白 */
  background: linear-gradient(180deg, #A3CDBB 0%, #F4F9F7 80px);
  /* 让背景有自然的延伸过渡感 */
}

.score-card {
  width: 100%;
  border-radius: 36px;
  /* 优雅的大圆角 */
  background: linear-gradient(145deg, #a7d0bc, #8ebfa8);
  /* 依然保留轻拟物的高级光影效果，但在矩形上更加舒展 */
  box-shadow:
    0 16px 36px rgba(142, 191, 168, 0.35),
    inset 0 4px 18px rgba(255, 255, 255, 0.45),
    inset 0 -4px 18px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  padding: 36px 20px;
  box-sizing: border-box;
}

.score-circle {
  position: relative;
  width: 130px;
  height: 130px;
  margin-bottom: 24px;
}

.circle-svg {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.progress-circle {
  transition: stroke-dasharray 1s ease;
  stroke: #ffffff !important;
}

.score-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 46px;
  font-weight: 700;
  color: #ffffff;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.score-info {
  text-align: center;
  width: 100%;
}

.status-badge {
  display: inline-block;
  background-color: rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(4px);
  padding: 8px 20px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.score-desc {
  font-size: 13px;
  /* 稍微调大一点点字体，因为横向空间变大了 */
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.5;
  padding: 0 10px;
}

/* ================= 列表区域 (保持不变) ================= */
.list-title-tag {
  font-size: 11px;
  font-weight: 800;
  color: #A3CDBB;
  letter-spacing: 2px;
  margin: 0 0 12px 24px;
  opacity: 0.8;
}

.security-group {
  margin-bottom: 16px;
  padding: 0 20px;
}

.group-content {
  background-color: #ffffff;
  border-radius: 20px;
  box-shadow: 0 4px 15px rgba(163, 205, 187, 0.05);
  overflow: hidden;
}

.method-item,
.control-item {
  display: flex;
  align-items: center;
  padding: 18px 16px;
  border-bottom: 1px solid #f5f5f5;
}

.method-item:last-child,
.control-item:last-child {
  border-bottom: none;
}

.method-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 14px;
  flex-shrink: 0;
}

.method-icon.wechat {
  background-color: #E6F4ED;
  color: #34A853;
}

.method-icon.phone {
  background-color: #F4F9F7;
  color: #A3CDBB;
}

.method-icon :deep(.el-icon) {
  font-size: 22px;
}

.method-info,
.control-info {
  flex: 1;
  min-width: 0;
}

.method-name,
.control-title {
  font-size: 15px;
  font-weight: 600;
  color: #2C3E50;
  margin-bottom: 4px;
}

.method-desc,
.control-subtitle {
  font-size: 12px;
  color: #94A3B8;
}

.method-status {
  flex-shrink: 0;
  margin-left: 8px;
}

.status-tag {
  padding: 5px 10px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 600;
}

.status-tag.active {
  background-color: #E6F4ED;
  color: #34A853;
}

.bottom-safe-area {
  height: 80px;
  flex-shrink: 0;
}
</style>