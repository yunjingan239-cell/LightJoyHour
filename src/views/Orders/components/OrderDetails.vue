<script setup lang="ts">
import { computed, ref } from 'vue'

interface Props {
  orderId?: string
  orderTime?: string
  paymentTime?: string
  tableNumber?: string
  pickupNumber?: string
  reservationTime?: string
  onCopyOrderNumber: () => void
}

const props = defineProps<Props>()

// 获取当前本地时间函数
const getCurrentLocalTime = () => {
  return new Date().toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// 动态获取实际操作时间：如果原时间为空，获取当前实时时间
const displayOrderTime = computed(() => {
  return props.orderTime || getCurrentLocalTime()
})

// 支付时间：如果有传入时间就使用，否则比下单时间晚3秒
const displayPaymentTime = computed(() => {
  if (props.paymentTime) {
    return props.paymentTime
  }
  
  // 模拟支付比下单晚3秒
  const now = new Date()
  now.setSeconds(now.getSeconds() + 3)
  return now.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
})

const displayReservationTime = computed(() => {
  // 优先使用传入的预定时间
  if (props.reservationTime) {
    // 确保传入的预定时间也使用相同的格式
    const date = new Date(props.reservationTime)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }
  
  // 如果没有传入，尝试从localStorage获取
  try {
    const currentOrder = localStorage.getItem('currentOrder')
    if (currentOrder) {
      const orderData = JSON.parse(currentOrder)
      if (orderData.reservationTime) {
        // 确保预定时间也使用相同的格式
        const date = new Date(orderData.reservationTime)
        return date.toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        })
      }
    }
  } catch (e) {
    console.error('获取预定时间失败:', e)
  }
  
  return '暂无'
})

const shouldShowOrderTimes = computed(() => {
  return true // 始终显示，获取实际操作时间
})
</script>

<template>
  <!-- 订单详情 -->
  <div class="order-details-section">
    <div class="section-header">
      <span class="section-title">订单详情</span>
    </div>
    <div class="detail-item">
      <span class="detail-label">订单编号</span>
      <div class="detail-value-with-copy">
        <span class="detail-value">{{ orderId || '暂无' }}</span>
        <button v-if="orderId" class="copy-btn" @click="onCopyOrderNumber">复制</button>
      </div>
    </div>
    <div v-if="shouldShowOrderTimes" class="detail-item">
      <span class="detail-label">下单时间</span>
      <span class="detail-value">{{ displayOrderTime }}</span>
    </div>
    <div v-if="shouldShowOrderTimes" class="detail-item">
      <span class="detail-label">支付时间</span>
      <span class="detail-value">{{ displayPaymentTime }}</span>
    </div>
    <div class="detail-item">
      <span class="detail-label">预定时间</span>
      <span class="detail-value">{{ displayReservationTime }}</span>
    </div>
    <div class="detail-item">
      <span class="detail-label">桌号</span>
      <span class="detail-value">{{ tableNumber || '暂无' }}</span>
    </div>
  </div>
</template>

<style scoped>
.order-details-section {
  background: #ffffff;
  margin-bottom: 8px;
}

.section-header {
  padding: 16px 16px 12px;
  border-bottom: 1px solid #f2f3f5;
}

.section-title {
  font-size: 16px;
  font-weight: 800;
  color: #1f2329;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f2f3f5;
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-label {
  font-size: 14px;
  color: #8b8e94;
}

.detail-value {
  font-size: 14px;
  color: #1f2329;
}

.detail-value-with-copy {
  display: flex;
  align-items: center;
  gap: 8px;
}

.copy-btn {
  padding: 4px 8px;
  border: 1px solid #f2f3f5;
  border-radius: 4px;
  background: #ffffff;
  color: #8b8e94;
  font-size: 12px;
  cursor: pointer;
}

.copy-btn:hover {
  background: #f8f9fa;
}
</style>
