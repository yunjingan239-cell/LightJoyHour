<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

interface Props {
  onOrderAgain: () => void
  onCallMerchant: () => void
}

defineProps<Props>()
</script>

<template>
  <!-- 头部状态 -->
  <div class="order-header">
    <div class="top-bar">
      <button class="back-btn" type="button" aria-label="返回" @click="router.push('/home')">
        <el-icon class="back-icon"><ele-ArrowLeft /></el-icon>
      </button>
      <div class="title">订单已完成</div>
      <button class="cart-btn" type="button" aria-label="致电商家" @click="onCallMerchant">
        <el-icon class="cart-icon"><ele-Phone /></el-icon>
      </button>
    </div>

    <div class="status-section">
      <div class="status-content">
        <div class="order-actions">
          <button class="action-btn" @click="onOrderAgain">
            <el-icon><ele-Plus /></el-icon>
            再来一单
          </button>
          <button class="action-btn" @click="onCallMerchant">
            <el-icon><ele-Phone /></el-icon>
            致电商家
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.order-header {
  padding: 18px 0 16px;
  background: linear-gradient(180deg, #A3CDBB 0%, rgba(163, 205, 187, 0.6) 50%, #F4F9F7 100%);
  margin-bottom: 8px;
}

.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 44px;
  position: relative;
  z-index: 1;
  padding: 0 16px;
}

.back-btn,
.cart-btn {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: none;
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
  font-size: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.2s;
}

.back-btn:hover,
.cart-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.back-btn:active,
.cart-btn:active {
  background: rgba(255, 255, 255, 0.24);
}

.back-icon,
.cart-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.back-icon :deep(svg),
.cart-icon :deep(svg) {
  width: 18px;
  height: 18px;
  color: #ffffff;
}

.title {
  color: #ffffff;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 0.5px;
}

.status-section {
  margin: 10px 16px 0;
  background: #ffffff;
  border-radius: 14px;
  padding: 14px;
  box-shadow: 0 10px 18px rgba(163, 205, 187, 0.15);
  position: relative;
  z-index: 1;
}

.status-content {
  text-align: center;
}

.order-actions {
  display: flex;
  gap: 10px;
  justify-content: center;
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  border-radius: 12px;
  border: 1px solid #f2f3f5;
  background: #f8f9fb;
  color: #8b8e94;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #f0f2f5;
}

.action-btn.active {
  background: rgba(146, 141, 168, 0.08);
  color: #928DA8;
  border-color: rgba(146, 141, 168, 0.2);
}
</style>
