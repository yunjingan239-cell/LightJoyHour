<script setup lang='ts' name="OrdersList">
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Document } from '@element-plus/icons-vue'
import Loading from '@/components/Loading.vue'
import { useOrderStore } from '@/stores/order'
import BackIcon from '@/components/BackIcon.vue'

const router = useRouter()
const route = useRoute()
const orderStore = useOrderStore()

const loading = ref(true)

const tabs = [
  { label: '全部', value: 'all' },
  { label: '未付款', value: 'unpaid' },
  { label: '已付款', value: 'paid' },
  { label: '已完成', value: 'completed' }
]

const activeTab = ref((route.query.status as string) || 'all')

watch(() => route.query.status, (newStatus) => {
  if (newStatus) {
    activeTab.value = newStatus as string
  }
})

const handleTabChange = (tabValue: string) => {
  activeTab.value = tabValue
  // 改变地址栏参数，但不刷新页面
  router.replace({ query: { status: tabValue } })
}

const filteredOrders = computed(() => {
  const allOrders = orderStore.orders || []
  if (activeTab.value === 'all') return allOrders
  return allOrders.filter((order: any) => order.status === activeTab.value)
})

// 格式化价格
const formatMoney = (v: number) => `¥${v.toFixed(2)}`

/** 行小计（单价 × 数量），与实付按行汇总一致 */
const lineSubtotal = (item: { price?: number; quantity?: number }) =>
  (Number(item.price) || 0) * (Number(item.quantity) || 0)

// 返回
const goBack = () => {
  router.back()
}

// 复制订单号
const copyOrderId = async (orderId: string) => {
  try {
    await navigator.clipboard.writeText(orderId)
    ElMessage.success('订单号已复制')
  } catch (error) {
    ElMessage.error('复制失败')
  }
}

// 获取订单列表
const loadOrders = async () => {
  try {
    loading.value = true
    orderStore.initialize()
  } catch (error) {
    console.error('加载订单失败:', error)
  } finally {
    loading.value = false
  }
}

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    'unpaid': '未付款',
    'pending': '未付款',
    'paid': '已支付',
    'completed': '已完成',
    'cancelled': '已取消'
  }
  return statusMap[status] || '未知状态'
}

const getStatusColor = (status: string) => {
  const colorMap: Record<string, string> = {
    'unpaid': '#B88B8D',     // 暖豆沙粉 (未付款)
    'pending': '#B88B8D',    // 暖豆沙粉
    'paid': '#928DA8',       // 冷烟紫 (已支付)
    'completed': '#A3CDBB',  // 莫兰迪绿 (已完成)
    'cancelled': '#8b8e94'   // 灰色
  }
  return colorMap[status] || '#8b8e94'
}

const goToOrderDetail = (order: any) => {
  const oid = String(order?.id || order?.orderId || '')
  if (!oid) {
    ElMessage.warning('订单信息不完整')
    return
  }
  router.push(`/orders/${encodeURIComponent(oid)}`)
}

onMounted(() => {
  orderStore.initialize()
  loadOrders()
})
</script>

<template>
  <div class="orders-page">
    <Loading :visible="loading" />

    <div class="header">
      <div class="back-btn" @click="goBack">
        <BackIcon />
      </div>
      <h1 class="title">我的订单</h1>
      <div class="placeholder"></div>
    </div>

    <div class="tabs-container">
      <div v-for="tab in tabs" :key="tab.value" class="tab-item" :class="{ active: activeTab === tab.value }"
        @click="handleTabChange(tab.value)">
        {{ tab.label }}
        <div v-if="activeTab === tab.value" class="tab-indicator"></div>
      </div>
    </div>

    <div class="orders-container">
      <div v-if="filteredOrders.length === 0" class="empty-orders">
        <div class="empty-icon">
          <el-icon :size="48">
            <Document />
          </el-icon>
        </div>
        <div class="empty-text">暂无相关订单</div>
      </div>

      <div v-else class="orders-list">
        <div
          v-for="order in filteredOrders"
          :key="order.id || order.orderId"
          class="order-card"
          @click="goToOrderDetail(order)"
        >
          <div class="order-header">
            <div class="merchant-info">
              <div class="merchant-name">{{ order.merchantName || '悦享轻食光' }}</div>
              <div class="order-id-section">
                <span class="order-id">订单号：{{ order.id || order.orderId || '—' }}</span>
                <button
                  class="copy-btn"
                  @click.stop="copyOrderId(String(order.id || order.orderId || ''))"
                >
                  复制
                </button>
              </div>
            </div>
            <div class="order-time">{{ order.orderTime }}</div>
          </div>

          <div class="order-content">
            <div class="order-items">
              <div v-for="(item, index) in order.items.slice(0, 3)" :key="index" class="order-item">
                <div class="item-info">
                  <div class="item-name">{{ item.name }}</div>
                  <div class="item-quantity">x{{ item.quantity }}</div>
                </div>
                <div class="item-price">{{ formatMoney(lineSubtotal(item)) }}</div>
              </div>
              <div v-if="order.items.length > 3" class="more-items">
                还有{{ order.items.length - 3 }}个商品...
              </div>
            </div>
          </div>

          <div class="order-footer">
            <div class="order-total">
              <span class="total-label">实付</span>
              <span class="total-amount">{{ formatMoney(order.totalPrice) }}</span>
            </div>
            <div class="order-status"
              :style="{ color: getStatusColor(order.status), backgroundColor: getStatusColor(order.status) + '1A' }">
              {{ getStatusText(order.status) }}
            </div>
          </div>
        </div>
      </div>

      <div class="bottom-tip">----------------------我是有底线的-----------------------</div>
    </div>
  </div>
</template>

<style scoped>
.orders-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #F8FAFB 0%, #F0F4F8 50%, #F5F7FA 100%);
  background-attachment: fixed;
}

.header {
  position: sticky;
  top: 0;
  display: flex;
  align-items: center;
  height: 70px;
  padding: 0 20px;
  background: linear-gradient(135deg, #ffffff 0%, #fafbfc 100%);
  backdrop-filter: blur(10px);
  z-index: 10;
  border-bottom: 1px solid rgba(146, 141, 168, 0.08);
  box-shadow: 0 2px 20px rgba(146, 141, 168, 0.06);
}

.placeholder {
  width: 44px;
  margin-left: 16px;
}

.back-btn {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f8f9fa 0%, #f0f2f5 100%);
  border: none;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(146, 141, 168, 0.08);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  margin-right: 16px;
}

.back-btn:hover {
  transform: translateX(-2px);
  box-shadow: 0 6px 20px rgba(146, 141, 168, 0.12);
}

.back-btn:active {
  transform: scale(0.96);
  background: linear-gradient(135deg, #e8eaed 0%, #e0e3e8 100%);
}

.back-btn :deep(.back-icon) {
  font-size: 22px;
  color: #333647;
  font-weight: 600;
}

.title {
  flex: 1;
  text-align: center;
  font-size: 20px;
  font-weight: 700;
  color: #2d3436;
  letter-spacing: 0.8px;
}

.tabs-container {
  display: flex;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(10px);
  padding: 0 20px;
  border-bottom: 1px solid rgba(146, 141, 168, 0.06);
  position: sticky;
  top: 70px;
  z-index: 9;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 16px 0;
  font-size: 15px;
  color: #6b7280;
  position: relative;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-weight: 500;
}

.tab-item:hover {
  color: #928DA8;
}

.tab-item.active {
  color: #7C76A8;
  font-weight: 600;
}

.tab-indicator {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 32px;
  height: 4px;
  border-radius: 2px;
  background: linear-gradient(90deg, #928DA8 0%, #B88B8D 100%);
  animation: slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes slideIn {
  from {
    width: 0;
    opacity: 0;
  }

  to {
    width: 32px;
    opacity: 1;
  }
}

.orders-container {
  padding: 20px;
  background-color: #f3f6f8;
}

.empty-orders {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 20px;
  text-align: center;
}

.empty-icon {
  color: rgba(146, 141, 168, 0.3);
  margin-bottom: 20px;
}

.empty-text {
  font-size: 16px;
  color: #9ca3af;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-card {
  background: linear-gradient(145deg, #ffffff 0%, #fafbfc 100%);
  border-radius: 20px;
  padding: 20px;
  box-shadow: 0 8px 24px rgba(146, 141, 168, 0.06);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  border: 1px solid rgba(146, 141, 168, 0.06);
}

.order-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px rgba(146, 141, 168, 0.12);
  border-color: rgba(146, 141, 168, 0.1);
}

.order-header {
  margin-bottom: 16px;
}

.merchant-info {
  margin-bottom: 10px;
}

.merchant-name {
  font-size: 17px;
  font-weight: 700;
  color: #2d3436;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.merchant-name::before {
  content: '';
  width: 4px;
  height: 16px;
  background: linear-gradient(180deg, #928DA8 0%, #B88B8D 100%);
  border-radius: 2px;
}

.order-id-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.order-id {
  font-size: 14px;
  color: #9ca3af;
  font-family: 'SF Mono', Monaco, 'Courier New', monospace;
}

.copy-btn {
  padding: 4px 12px;
  border: none;
  border-radius: 8px;
  background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
  color: #6b7280;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.copy-btn:hover {
  background: linear-gradient(135deg, #928DA8 0%, #7C76A8 100%);
  color: #ffffff;
  transform: translateY(-1px);
}

.order-time {
  font-size: 13px;
  color: #9ca3af;
}

.order-content {
  margin-bottom: 16px;
  padding: 16px;
  background: linear-gradient(135deg, #fafbfc 0%, #f5f7fa 100%);
  border-radius: 12px;
}

.order-items {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.order-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}

.item-info {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
}

.item-name {
  font-size: 15px;
  color: #2d3436;
  font-weight: 600;
}

.item-quantity {
  font-size: 13px;
  color: #9ca3af;
  padding: 2px 8px;
  background: rgba(146, 141, 168, 0.08);
  border-radius: 6px;
}

.item-price {
  font-size: 15px;
  color: #374151;
  font-weight: 700;
}

.more-items {
  font-size: 13px;
  color: #9ca3af;
  text-align: center;
  padding: 8px 0;
  margin-top: 4px;
  border-top: 1px dashed rgba(146, 141, 168, 0.1);
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid rgba(146, 141, 168, 0.06);
}

.order-total {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.total-label {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

.total-amount {
  font-size: 22px;
  font-weight: 800;
  background: linear-gradient(135deg, #7C76A8 0%, #928DA8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.order-status {
  font-size: 13px;
  font-weight: 600;
  padding: 6px 16px;
  border-radius: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.bottom-tip {
  text-align: center;
  padding: 24px;
  font-size: 14px;
  color: rgba(146, 141, 168, 0.4);
  letter-spacing: 2px;
}
</style>