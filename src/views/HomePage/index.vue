<template>
  <div class="welcome-page">
    <div class="accent-line"></div>

    <!-- Background decorative circles -->
    <div class="bg-circle bg-circle-1"></div>
    <div class="bg-circle bg-circle-2"></div>
    <div class="bg-circle bg-circle-3"></div>

    <!-- Top right decoration -->
    <div class="deco-top-right">
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
        <circle cx="20" cy="20" r="19" stroke="#5A9A6A" stroke-width="0.5" stroke-dasharray="3 4" opacity="0.4"/>
        <circle cx="20" cy="20" r="3" fill="#5A9A6A" opacity="0.3"/>
      </svg>
    </div>

    <!-- Main Content -->
    <div class="content">
      <!-- Hero logo -->
      <div class="hero-illustration">
        <img src="/src/styles/logo.png" alt="Logo" class="hero-logo" />
      </div>

      <div class="tagline-small">悦享 · 轻食 · 光</div>
      <div class="brand-name">悦享<span>轻</span>食光</div>
      <div class="brand-sub">清淡·营养·品质生活</div>

      <div class="features">
        <div v-for="pill in pills" :key="pill" class="pill">{{ pill }}</div>
      </div>



      <button class="cta-btn" @click="handleStart">开始体验</button>
      <div class="cta-secondary"><a href="#" @click.prevent="handleLogin">立即登录</a></div>
    </div>
    <LoginModal v-model:visible="showLoginModal" @login="handleLoginSubmit" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAppStore } from '@/stores/app'
import LoginModal from '@/components/LoginModal.vue'

const router = useRouter()
const appStore = useAppStore()
const pills = ['智能点餐', 'AI推荐', '方便快捷']

const showLoginModal = ref(false)

const handleStart = () => {
  if (!appStore.isAuthenticated) {
    ElMessage.warning('您还没有登录，请先登录')
    return
  }
  router.push('/home')
}

const handleLogin = () => {
  showLoginModal.value = true
}

const handleLoginSubmit = () => {
  // 登录态已在 LoginModal 内写入，此处可做跳转等扩展
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@300;400;600&family=Noto+Sans+SC:wght@300;400;500&display=swap');

.welcome-page {
  width: 100%;
  height: 100%;
  background: #F5F7F2;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.welcome-page::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(140,185,140,0.10) 1px, transparent 1px),
    linear-gradient(90deg, rgba(140,185,140,0.10) 1px, transparent 1px);
  background-size: 26px 26px;
  z-index: 0;
}

.bg-circle {
  position: absolute;
  border-radius: 50%;
}
.bg-circle-1 {
  width: 280px; height: 280px;
  background: radial-gradient(circle at 40% 40%, #B5D9B0 0%, #8BC48B 50%, transparent 75%);
  top: -80px; right: -80px;
  opacity: 0.75;
}
.bg-circle-2 {
  width: 180px; height: 180px;
  background: radial-gradient(circle at 50% 50%, #C8E2C4 0%, #A8D5A2 60%, transparent 80%);
  top: 60px; right: -60px;
  opacity: 0.4;
}
.bg-circle-3 {
  width: 220px; height: 220px;
  background: radial-gradient(circle at 50% 60%, #E8B4B8 0%, #D4909A 50%, transparent 75%);
  bottom: 60px; left: -60px;
  opacity: 0.65;
}

.accent-line {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 3px;
  background: linear-gradient(90deg, #6AAE6A 0%, #A8D5A2 50%, #E8B4B8 100%);
}

.content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px 28px 10px;
  position: relative;
  z-index: 2;
}

.hero-illustration {
  width: 160px;
  height: 160px;
  margin-bottom: 28px;
  animation: floatAnim 3s ease-in-out infinite;
}

.hero-logo {
  width: 100%;
  height: 100%;
  object-fit: contain;
  margin-top: 10px;
}

@keyframes floatAnim {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
}

.tagline-small {
  font-family: 'Noto Sans SC', sans-serif;
  font-size: 11px;
  font-weight: 300;
  letter-spacing: 0.3em;
  color: #4A8C5C;
  margin-bottom: 10px;
  opacity: 0;
  animation: fadeUp 0.6s ease 0.3s forwards;
}

.brand-name {
  font-family: 'Noto Serif SC', serif;
  font-size: 28px;
  font-weight: 600;
  color: #2D3A2E;
  letter-spacing: 0.08em;
  margin-bottom: 8px;
  opacity: 0;
  animation: fadeUp 0.6s ease 0.5s forwards;
}

.brand-name span {
  color: #4A8C5C;
}

.brand-sub {
  font-family: 'Noto Sans SC', sans-serif;
  font-size: 12px;
  font-weight: 300;
  color: #7A9B7A;
  letter-spacing: 0.15em;
  margin-bottom: 32px;
  opacity: 0;
  animation: fadeUp 0.6s ease 0.7s forwards;
}

.features {
  display: flex;
  gap: 8px;
  margin-bottom: 36px;
  opacity: 0;
  animation: fadeUp 0.6s ease 0.9s forwards;
}

.pill {
  font-family: 'Noto Sans SC', sans-serif;
  font-size: 10px;
  font-weight: 400;
  color: #3D6B3D;
  background: rgba(255, 255, 255, 0.75);
  border: 0.5px solid rgba(120, 175, 120, 0.35);
  border-radius: 20px;
  padding: 4px 10px;
  letter-spacing: 0.05em;
}

.cta-btn {
  width: 100%;
  padding: 14px 0;
  background: rgba(255, 255, 255, 0.82);
  color: #2D3A2E;
  border: 0.5px solid rgba(180, 215, 180, 0.5);
  border-radius: 14px;
  font-family: 'Noto Sans SC', sans-serif;
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 0.15em;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  opacity: 0;
  animation: fadeUp 0.6s ease 1.1s forwards;
  transition: box-shadow 0.2s, transform 0.15s;
  box-shadow: 0 4px 18px rgba(140, 190, 140, 0.18), 0 1px 4px rgba(0,0,0,0.05);
}

.cta-btn::after {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(255,255,255,0.12);
  opacity: 0;
  transition: opacity 0.2s;
}
.cta-btn:hover::after { opacity: 1; }
.cta-btn:hover {
  box-shadow: 0 8px 28px rgba(140,190,140,0.28);
  transform: translateY(-1px);
}

.cta-secondary {
  margin-top: 12px;
  font-family: 'Noto Sans SC', sans-serif;
  font-size: 12px;
  font-weight: 300;
  color: #9BB89B;
  letter-spacing: 0.08em;
  opacity: 0;
  animation: fadeUp 0.5s ease 1.3s forwards;
}

.cta-secondary a {
  color: #4A8C5C;
  text-decoration: none;
  font-weight: 400;
}

.deco-top-right {
  position: absolute;
  top: 16px; right: 18px;
  opacity: 0;
  animation: fadeUp 0.5s ease 0.2s forwards;
  z-index: 2;
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>