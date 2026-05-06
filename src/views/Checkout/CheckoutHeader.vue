<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

defineProps<{
  takeMode: 'dineIn' | 'takeAway'
}>()

const emit = defineEmits<{
  (e: 'update:takeMode', value: 'dineIn' | 'takeAway'): void
}>()

const goBack = () => {
  router.push('/home')
}

</script>

<template>
  <div class="checkout-header">
    <div class="top-bar">
      <button class="back-btn" type="button" aria-label="返回" @click="goBack">
        <el-icon class="back-icon"><ele-ArrowLeft /></el-icon>
      </button>
      <div class="title">确认订单</div>
    </div>

    <div class="mode-section">
      <div class="mode-title">请选择就餐方式</div>
      <div class="mode">
        <button class="mode-btn" :class="{ active: takeMode === 'dineIn' }" @click="emit('update:takeMode', 'dineIn')">
          <el-icon class="mode-icon"><ele-HomeFilled /></el-icon>
          <span>堂食</span>
        </button>
        <button class="mode-btn" :class="{ active: takeMode === 'takeAway' }"
          @click="emit('update:takeMode', 'takeAway')">
          <el-icon class="mode-icon"><ele-Calendar /></el-icon>
          <span>预定</span>
        </button>
      </div>
      <div class="tip">
        <span class="tip-dot"></span>
        温馨提示：请选定堂食，避免漏餐
      </div>
    </div>
  </div>
</template>

<style scoped>
.checkout-header {
  margin-bottom: 20px;
  background: linear-gradient(180deg, #A3CDBB 0%, rgba(163, 205, 187, 0.6) 50%, #F4F9F7 100%);
  padding-bottom: -10px;
}

.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 44px;
  position: relative;
  z-index: 1;
  padding: 0 16px;
  margin-bottom: 10px;
  background: #A3CDBB;
  margin: -20px -16px 10px -16px;
  padding: 18px 16px 16px 16px;
}

.back-btn {
  position: absolute;
  left: 16px;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: none;
  background: rgba(255, 255, 255, 0.22);
  color: var(--bg-white);
  font-size: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.2s;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.back-btn:active {
  background: rgba(255, 255, 255, 0.24);
}

.back-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.back-icon :deep(svg) {
  width: 18px;
  height: 18px;
  color: var(--bg-white);
}

.title {
  color: var(--bg-white);
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 0.5px;
  text-align: center;
  flex: 1;
}

.mode-section {
  margin: 0 16px;
  background: var(--bg-white);
  border-radius: 14px;
  padding: 14px;
  box-shadow: 0 6px 14px rgba(163, 205, 187, 0.15);
  position: relative;
  z-index: 1;
}

.mode-title {
  font-size: 14px;
  font-weight: 800;
  color: var(--text-main);
  margin-bottom: 10px;
}

.mode {
  display: flex;
  gap: 10px;
}

.mode-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  background: #f8f9fb;
  color: var(--text-sub);
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.mode-btn:hover {
  background: #f0f2f5;
}

.mode-btn.active {
  background: rgba(146, 141, 168, 0.08);
  color: var(--primary);
  border-color: rgba(146, 141, 168, 0.2);
}

.mode-icon {
  font-size: 18px;
  color: inherit;
}

.mode-icon :deep(svg) {
  width: 18px;
  height: 18px;
}

.tip {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  color: var(--text-muted);
  font-size: 12px;
}

.tip-dot {
  width: 6px;
  height: 6px;
  background: var(--primary);
  border-radius: 999px;
  display: inline-block;
}
</style>
