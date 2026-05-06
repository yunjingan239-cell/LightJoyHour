<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Service, Star, User } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'
import { UserRole } from '@/types'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'login'): void
}>()

const appStore = useAppStore()
const agreed = ref(false)

const closeModal = () => {
  emit('update:visible', false)
}

const handleOverlayClick = (e: MouseEvent) => {
  if (e.target === e.currentTarget) {
    closeModal()
  }
}

/** 微信授权：写入登录态（后续可在此处接入真实微信 code 换 token 接口） */
const handleLogin = () => {
  if (!agreed.value) {
    return
  }
  const tokenValue = `wx_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`
  appStore.login(
    {
      nickname: '微信用户',
      avatar: '',
      role: UserRole.CUSTOMER
    },
    UserRole.CUSTOMER,
    tokenValue
  )
  ElMessage.success('登录成功')
  emit('login')
  closeModal()
}

watch(() => props.visible, (newVal) => {
  if (!newVal) {
    agreed.value = false
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-overlay">
      <div v-if="visible" class="modal-overlay" @click="handleOverlayClick">
        <Transition name="modal-slide">
          <div v-if="visible" class="modal-content" @click.stop>
            <button class="close-btn" @click="closeModal">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M15 5L5 15M5 5L15 15" stroke="#1f2329" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </button>

            <div class="decorative-leaf leaf-1"></div>
            <div class="decorative-leaf leaf-2"></div>
            <div class="decorative-leaf leaf-3"></div>
            <div class="decorative-leaf leaf-4"></div>

            <img class="logo-img" src="/src/styles/logo一.jpg" alt="悦享轻食光 Logo" />
            <div class="modal-subtitle">开启你的轻食生活</div>

            <div class="features">
              <div class="feature-item">
                <div class="feature-icon">
                  <Service style="width: 18px; height: 18px; color: #8BC48B;" />
                </div>
                <div class="feature-text">智能点餐</div>
              </div>
              <div class="feature-divider"></div>
              <div class="feature-item">
                <div class="feature-icon">
                  <Star style="width: 18px; height: 18px; color: #8BC48B;" />
                </div>
                <div class="feature-text">个性推荐</div>
              </div>
              <div class="feature-divider"></div>
              <div class="feature-item">
                <div class="feature-icon">
                  <User style="width: 18px; height: 18px; color: #8BC48B;" />
                </div>
                <div class="feature-text">健康饮食管理</div>
              </div>
            </div>

            <div class="agreement-section">
              <label class="checkbox-label">
                <input v-model="agreed" type="checkbox" class="checkbox" />
                <span class="checkbox-text">
                  我已阅读并同意<a href="#" class="link">《用户协议》</a>和<a href="#" class="link">《隐私政策》</a>
                </span>
              </label>
            </div>

            <button class="login-btn" :class="{ disabled: !agreed }" @click="handleLogin">微信授权登陆</button>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 0;
}

.modal-overlay-enter-active,
.modal-overlay-leave-active {
  transition: opacity 0.3s ease;
}

.modal-overlay-enter-from,
.modal-overlay-leave-to {
  opacity: 0;
}

.modal-content {
  width: 100%;
  max-width: 375px;
  background: #ffffff;
  border-radius: 24px 24px 0 0;
  padding: 10px 24px 10px;
  position: relative;
  box-shadow: 0 -4px 24px rgba(0, 0, 0, 0.12);
  overflow: hidden;
}

.modal-content::before,
.modal-content::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
}

.modal-content::before {
  width: 80px;
  height: 80px;
  background: rgb(232, 242, 231);
  border-radius: 0 0 100% 0;
}

.modal-content::after {
  width: 50px;
  height: 50px;
  background: rgb(214, 231, 211);
  border-radius: 0 0 100% 0;
}

.modal-slide-enter-active,
.modal-slide-leave-active {
  transition: transform 0.4s cubic-bezier(0.32, 0.72, 0, 1);
}

.modal-slide-enter-from,
.modal-slide-leave-to {
  transform: translateY(100%);
}

.close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s;
}

.close-btn:hover {
  background: #f5f5f5;
}

.decorative-leaf {
  position: absolute;
  background-size: contain;
  background-repeat: no-repeat;
  opacity: 0.6;
}

.leaf-1 {
  width: 80px;
  height: 80px;
  top: 10%;
  left: -20px;
  background-image: url('data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"%3E%3Cpath d="M10 60 Q30 20 70 30 Q50 40 30 50 Q20 55 10 60" fill="none" stroke="%23A3CDBB" stroke-width="2"/%3E%3Cpath d="M25 55 Q45 35 65 40" fill="none" stroke="%23A3CDBB" stroke-width="1.5"/%3E%3C/svg%3E');
  transform: rotate(-15deg);
}

.leaf-2 {
  width: 60px;
  height: 60px;
  top: 15%;
  left: 10px;
  background-image: url('data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60"%3E%3Cpath d="M5 45 Q20 15 50 25 Q35 35 20 42 Q12 46 5 45" fill="none" stroke="%238BC48B" stroke-width="1.5"/%3E%3C/svg%3E');
  transform: rotate(-25deg);
}

.leaf-3 {
  width: 70px;
  height: 70px;
  top: 35%;
  right: -15px;
  background-image: url('data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="70" height="70" viewBox="0 0 70 70"%3E%3Cpath d="M60 50 Q40 15 10 25 Q25 38 40 45 Q50 49 60 50" fill="none" stroke="%23A3CDBB" stroke-width="2"/%3E%3Cpath d="M45 42 Q25 25 15 30" fill="none" stroke="%23A3CDBB" stroke-width="1.5"/%3E%3C/svg%3E');
  transform: rotate(20deg);
}

.leaf-4 {
  width: 50px;
  height: 50px;
  top: 40%;
  right: 5px;
  background-image: url('data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 50 50"%3E%3Cpath d="M45 38 Q30 10 5 18 Q18 28 30 34 Q40 37 45 38" fill="none" stroke="%238BC48B" stroke-width="1.5"/%3E%3C/svg%3E');
  transform: rotate(30deg);
}

.logo-img {
  display: block;
  margin: 0 auto 8px;
  width: 250px;
  height: 140px;
  max-width: 100%;
}

.modal-title {
  font-size: 32px;
  font-weight: 700;
  color: #2C5F45;
  text-align: center;
  margin-bottom: 6px;
  letter-spacing: 1px;
}

.modal-tagline {
  font-size: 15px;
  color: #5E9B7C;
  text-align: center;
  margin-bottom: 16px;
  letter-spacing: 1px;
}

.modal-subtitle {
  font-size: 20px;
  font-weight: 500;
  color: #5E9B7C;
  text-align: center;
  margin-bottom: 16px;
  letter-spacing: 2px;
  position: relative;
  padding: 8px 0;
}

.modal-subtitle::before,
.modal-subtitle::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 40px;
  height: 1px;
  background: linear-gradient(90deg, transparent, #A3CDBB);
}

.modal-subtitle::before {
  left: 20%;
  transform: translateY(-50%);
}

.modal-subtitle::after {
  right: 20%;
  transform: translateY(-50%) rotate(180deg);
}

.features {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0;
  margin-bottom: 36px;
  padding: 0 16px;
}

.feature-divider {
  width: 1px;
  height: 24px;
  background: rgba(139, 196, 139, 0.3);
  margin: 0 8px;
}

.feature-item {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 4px;
}

.feature-icon {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: rgba(139, 196, 139, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.feature-text {
  font-size: 11px;
  color: #4F7963;
  text-align: left;
  font-weight: 500;
}

.agreement-section {
  margin-bottom: 24px;
  padding: 0 4px;
}

.checkbox-label {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  cursor: pointer;
  user-select: none;
  font-size: 14px;
  margin-top: 0;
  padding-top: 0;
  margin-bottom: -15px;
}

.checkbox {
  width: 13px;
  height: 13px;
  border: 1.5px solid #d0d7de;
  border-radius: 4px;
  cursor: pointer;
  accent-color: #8BC48B;
  margin-top: 2px;
  flex-shrink: 0;
  margin-left: 55px;
  padding-left: 0;
  margin-right: 0;
  padding-top: 0;
}

.checkbox-text {
  font-size: 10px;
  color: #4F7963;
  line-height: 1.5;
  margin-left: -3px;
}

.link {
  color: #5E9B7C;
  text-decoration: none;
  font-weight: 500;
}

.link:hover {
  text-decoration: underline;
}

.login-btn {
  width: 100%;
  height: 52px;
  background: linear-gradient(90deg, #8BC48B 0%, #A3CDBB 50%, #8BC48B 100%);
  color: white;
  border: none;
  border-radius: 24px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 8px 20px rgba(139, 196, 139, 0.4);
  letter-spacing: 1px;
  position: relative;
  overflow: hidden;
}

.login-btn::after {
  content: '';
  position: absolute;
  bottom: -8px;
  right: -8px;
  width: 60px;
  height: 60px;
  background-image: url('data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60"%3E%3Cpath d="M55 50 Q35 20 10 30 Q25 42 40 47 Q50 50 55 50" fill="none" stroke="%23A3CDBB" stroke-width="1.5" opacity="0.5"/%3E%3C/svg%3E');
  background-size: contain;
  background-repeat: no-repeat;
}

.login-btn:hover:not(.disabled) {
  background: linear-gradient(90deg, #8BC48B 0%, #7AB87A 100%);
  transform: translateY(-2px);
  box-shadow: 0 12px 28px rgba(139, 196, 139, 0.45);
}

.login-btn:active:not(.disabled) {
  transform: translateY(0);
}

.login-btn.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
