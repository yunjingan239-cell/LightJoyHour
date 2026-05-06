<script setup lang='ts' name="OrderDetail">

import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElAlert } from 'element-plus'
import { copySuccess } from '@/api/move/copy'
import { getMenuData } from '@/api/move/menu'
import { getMerchantPhone } from '@/api/move/merchant'
import { getOrderDetail } from '@/api/move/orders'
import OrderHeader from './components/OrderHeader.vue'
import ItemsList from './components/ItemsList.vue'
import ContactSection from './components/ContactSection.vue'
import OrderDetails from './components/OrderDetails.vue'
import OrderNotes from './components/OrderNotes.vue'
import Loading from '@/components/Loading.vue'
import { useOrderStore } from '@/stores/order'
import { formatOrderDateTime, mapOrderLineItems, sumLineItems } from '@/utils/orderNormalize'

const router = useRouter()
const route = useRoute()
const orderStore = useOrderStore()
const orderData = ref<any>(null)
const menuData = ref<any[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const visible = ref(false)

const formatMoney = (v: number | undefined | null) => {
  if (v === undefined || v === null || isNaN(v)) return '¥0.00'
  return `¥${v.toFixed(2)}`
}

const generateOrderId = (tableName: string) => {
  const timestamp = Date.now().toString().slice(-10)
  const tableCode = tableName ? tableName.replace(/[^A-Za-z0-9]/g, '') : '000'
  return `ORD${tableCode}${timestamp}`
}

const formatDateTime = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

const loadOrderData = async () => {
  try {
    loading.value = true
    error.value = null

    const orderId = route.params.id
    const idParam = orderId != null ? decodeURIComponent(String(orderId)) : ''

    const now = new Date()
    const currentTime = formatDateTime(now)

    const tableName = orderStore.orderInfo?.tableName || 'A01'

    const generatedOrderId = generateOrderId(tableName)

    let orderDetails: any = null
    let hasApiData = false

    if (idParam) {
      const matchedOrder = orderStore.orders.find(
        (o: any) => String(o.id) === idParam || String(o.orderId) === idParam
      )
      if (matchedOrder) {
        orderDetails = matchedOrder
      } else {
        try {
          const response: any = await getOrderDetail(idParam)
          if (response.code === 20000 || response.CODE === 20000) {
            orderDetails = response.DATA || response.data?.orderDetails || response.data
            hasApiData = true
          }
        } catch {
        }
      }
    } else if (orderStore.currentOrder) {
      orderDetails = orderStore.currentOrder
    }

    if (!orderDetails) {
      orderDetails = {
        id: generatedOrderId,
        orderTime: currentTime,
        paymentTime: currentTime,
        tableNumber: tableName,
        pickupNumber: Math.floor(Math.random() * 900) + 100,
        status: 'completed',
        merchantName: '悦享轻食光',
        notes: orderStore.orderInfo?.remark || ''
      }
    }

    await loadMenuData()

    /** 优先使用当前路由对应订单的行项目，避免误用「购物车遗留」的 currentOrder */
    let orderItems: any[] = mapOrderLineItems(orderDetails)

    const co = orderStore.currentOrder
    if (
      orderItems.length === 0 &&
      co &&
      co.items &&
      co.items.length > 0 &&
      idParam &&
      (String(co.orderId) === idParam || String((co as { id?: string }).id) === idParam)
    ) {
      orderItems = mapOrderLineItems({ items: co.items })
    }

    const lineSum = sumLineItems(orderItems)
    const apiTotal = Number(orderDetails.totalPrice)
    const totalPrice =
      lineSum > 0 ? lineSum : !isNaN(apiTotal) && apiTotal > 0 ? apiTotal : lineSum

    const formatTimeValue = (timeStr: string | undefined): string => {
      if (!timeStr) return currentTime
      return formatOrderDateTime(timeStr)
    }

    const getNotes = (): string => {
      if (orderStore.currentOrder && orderStore.currentOrder.remark) {
        return orderStore.currentOrder.remark
      }
      if (orderStore.orderInfo && orderStore.orderInfo.remark) {
        return orderStore.orderInfo.remark
      }
      if (orderDetails.notes) return orderDetails.notes
      if (orderDetails.orderRemark) return orderDetails.orderRemark
      if (orderDetails.remark) return orderDetails.remark
      try {
        const savedOrderInfo = localStorage.getItem('orderInfo')
        if (savedOrderInfo) {
          const info = JSON.parse(savedOrderInfo)
          if (info.remark) return info.remark
        }
        const savedOrder = localStorage.getItem('currentOrder')
        if (savedOrder) {
          const order = JSON.parse(savedOrder)
          if (order.remark) return order.remark
        }
      } catch {
      }
      return ''
    }

    orderData.value = {
      id: orderDetails.id || orderDetails.orderId || idParam || generatedOrderId,
      orderTime: formatTimeValue(orderDetails.orderTime || orderDetails.createTime),
      paymentTime: formatTimeValue(orderDetails.paymentTime || orderDetails.payTime),
      tableNumber: tableName || orderDetails.tableNumber || orderDetails.tableId,
      pickupNumber: String(orderDetails.pickupNumber || orderDetails.pickupCode || Math.floor(Math.random() * 900) + 100),
      reservationTime: orderDetails.reservationTime,
      notes: getNotes(),
      totalPrice: totalPrice,
      status: orderDetails.status || 'completed',
      merchantName: orderDetails.merchantName || '悦享轻食光',
      items: orderItems
    }
  } catch (err) {
    console.error('加载订单数据失败:', err)
    error.value = '获取订单详情失败'
  } finally {
    loading.value = false
    setTimeout(() => {
      visible.value = true
    }, 100)
  }
}

const loadMenuData = async () => {
  try {
    const res = await getMenuData()
    if (res.code === 200 && res.data && res.data.menus) {
      menuData.value = res.data.menus.map(item => ({
        id: item.id,
        menuId: item.menuId,
        name: item.menuName,
        category: item.category,
        price: item.price,
        status: item.status,
        image: item.image
      }))
    }
  } catch (error) {
    console.error('加载菜单数据失败:', error)
  }
}

const getMenuItemInfo = (itemId: number) => {
  return menuData.value.find(item => item.id === itemId)
}

const orderAgain = () => {
  router.push('/home')
}

const callMerchant = async () => {
  try {
    const response = await getMerchantPhone()
    if (response.CODE === 20000 && response.MESSAGE) {
      ElMessage.success(response.MESSAGE)
    } else {
      ElMessage.error('获取商家电话失败')
    }
  } catch (error) {
    console.error('获取商家电话失败:', error)
    ElMessage.error('获取商家电话失败')
  }
}

const copyOrderNumber = async () => {
  if (orderData.value?.id) {
    try {
      await navigator.clipboard.writeText(orderData.value.id.toString())

      const response = await copySuccess()

      if (response.code === 20000) {
        ElMessage.success(response.message)
      } else {
        ElMessage.error('复制失败')
      }
    } catch (error) {
      console.error('复制失败:', error)
      ElMessage.error('复制失败')
    }
  }
}

onMounted(() => {
  orderStore.initialize()
  loadOrderData()
})
</script>

<template>
  <div class="order-detail" :class="{ 'animate-in': visible }">
    <Loading :visible="loading" />

    <div v-if="error && !loading" class="error-message">
      <el-alert :title="error" type="error" :closable="false" show-icon />
    </div>

    <OrderHeader :on-order-again="orderAgain" :on-call-merchant="callMerchant" />

    <ItemsList v-if="orderData && orderData.items" :order-items="orderData.items" :menu-items="menuData"
      :get-menu-item-info="getMenuItemInfo" :format-money="formatMoney" />

    <ContactSection v-if="orderData" :total-price="orderData.totalPrice" :on-call-merchant="callMerchant"
      :format-money="formatMoney" />

    <OrderDetails v-if="orderData" :order-id="orderData.id" :order-time="orderData.orderTime"
      :payment-time="orderData.paymentTime" :table-number="orderData.tableNumber"
      :pickup-number="orderData.pickupNumber" :reservation-time="orderData.reservationTime"
      :on-copy-order-number="copyOrderNumber" />

    <OrderNotes v-if="orderData" :notes="orderData.notes" />
  </div>
</template>

<style scoped>
.order-detail {
  --primary: #7FB8A3;
  --text-main: #2D3E4F;
  --text-sub: #5A6D7C;
  --text-muted: #8FA3B2;
  --bg-white: #ffffff;
  --bg-page: #F5FAF8;
  --border-color: #D8E8E0;
  background: var(--bg-page);
  min-height: 100vh;
  overflow-y: auto;
  opacity: 0;
  transform: translateY(20px);
  transition: opacity 0.5s ease, transform 0.5s ease;
}

.order-detail.animate-in {
  opacity: 1;
  transform: translateY(0);
}

.error-message {
  padding: 20px;
  margin-bottom: 20px;
}
</style>