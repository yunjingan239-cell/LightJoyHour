<script setup lang='ts' name="Checkout">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { Dish } from '@/types'
import { getMenuData } from '@/api/move/menu'
import { createPayment, type PaymentRequest } from '@/api/move/payment'
import { getMissingReservationTimeMessage } from '@/api/move/messages'
import Loading from '@/components/Loading.vue'
import CheckoutHeader from './CheckoutHeader.vue'
import MobileDateTimePicker from '@/components/MobileDateTimePicker.vue'
import { useCartStore } from '@/stores/cart'
import { useOrderStore } from '@/stores/order'

const router = useRouter()
const cartStore = useCartStore()
const orderStore = useOrderStore()

const takeMode = ref<'dineIn' | 'takeAway'>('dineIn')
const reservationTime = ref('')
const note = ref('')
const payMethod = ref<'wechat' | 'alipay'>('wechat')

const dishes = ref<Dish[]>([])
const loading = ref(true)

const formatMoney = (v: number) => `¥${v.toFixed(2)}`

const handleModeChange = (mode: 'dineIn' | 'takeAway') => {
  if (mode === 'dineIn') {
    reservationTime.value = ''
  }
}

watch(takeMode, (newMode) => {
  handleModeChange(newMode)
})

const cartItems = computed(() => {
  return Object.entries(cartStore.quantities)
    .filter(([_, q]) => q > 0)
    .map(([id, q]) => {
      const dish = dishes.value.find(d => d.id === Number(id))
      return dish ? { ...dish, quantity: q } : null
    })
    .filter(Boolean) as (Dish & { quantity: number })[]
})

const totalPrice = computed(() => {
  return cartStore.calculateCartTotal(dishes.value)
})

const loadMenu = async () => {
  try {
    loading.value = true
    const res = await getMenuData()
    if (res.code === 200 && res.data && res.data.menus) {
      const menuList = res.data.menus
      dishes.value = menuList.map(item => ({
        id: item.id,
        categoryId: item.category || 'other',
        name: item.menuName,
        desc: item.status === 'outOfStock' ? '售罄' : '',
        price: item.price,
        image: item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=60'
      }))
    }
  } catch (error) {
    console.error('加载菜单失败:', error)
  } finally {
    loading.value = false
  }
}

const loadCart = () => {
  cartStore.initialize()
  if (cartStore.totalCount === 0 && dishes.value.length > 0) {
    const pick = dishes.value.slice(0, 2)
    pick.forEach(d => cartStore.updateQuantity(d.id, 1))
  }
}

const inc = (id: number) => {
  cartStore.increaseQuantity(id)
}

const dec = (id: number) => {
  cartStore.decreaseQuantity(id)
}

const goBack = () => {
  router.push('/home')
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

const payNow = async () => {
  if (cartItems.value.length === 0) {
    ElMessage.warning('购物车为空，请先添加菜品')
    return
  }

  if (takeMode.value === 'takeAway' && !reservationTime.value) {
    try {
      const res = await getMissingReservationTimeMessage()
      ElMessage.warning(res.data.content || res.message)
    } catch (error) {
      ElMessage.warning('请选择预定时间')
    }
    return
  }

  try {
    loading.value = true

    const paymentData: PaymentRequest = {
      items: cartItems.value.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      })),
      totalPrice: totalPrice.value,
      takeMode: takeMode.value,
      note: note.value,
      payMethod: payMethod.value,
      reservationTime: takeMode.value === 'takeAway' ? reservationTime.value : undefined
    }

    const response = await createPayment(paymentData)

    if (response.code === 20000) {
      const tableName = orderStore.orderInfo?.tableName || 'A01'
      const currentTime = formatDateTime(new Date())
      const orderId = generateOrderId(tableName)
      
      const orderData = {
        id: orderId,
        orderId: orderId,
        items: cartItems.value.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity
        })),
        totalPrice: totalPrice.value,
        tableName: tableName,
        orderTime: currentTime,
        paymentTime: currentTime,
        status: 'paid',
        merchantName: '校园餐饮店',
        remark: note.value,
        reservationTime: takeMode.value === 'takeAway' ? reservationTime.value : undefined
      }

      orderStore.setCurrentOrder(orderData)
      orderStore.addOrder(orderData)

      ElMessage.success('支付成功！')

      cartStore.clearCart()

      router.push('/orders-detail')
    } else {
      ElMessage.error(response.message || '支付失败')
    }
  } catch (error) {
    ElMessage.error('支付失败，请重试')
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadMenu()
  loadCart()
})
</script>

<template>
  <div class="checkout">
    <Loading :visible="loading" />

    <CheckoutHeader v-model:takeMode="takeMode" />

    <div class="section">
      <div class="section-title">店内菜单</div>
      <div v-if="cartItems.length === 0" class="empty">暂无菜品</div>
      <div v-else class="cart-list">
        <div v-for="item in cartItems" :key="item.id" class="cart-item">
          <img :src="item.image" :alt="item.name" class="item-img" />
          <div class="item-info">
            <div class="item-name">{{ item.name }}</div>
            <div class="item-desc">{{ item.desc || '美味菜品' }}</div>
          </div>
          <div class="item-qty">
            <button class="qty-btn" @click="dec(item.id)">-</button>
            <span class="qty">{{ item.quantity }}</span>
            <button class="qty-btn primary" @click="inc(item.id)">+</button>
          </div>
          <div class="item-price">{{ formatMoney(item.price) }}</div>
        </div>
      </div>
      <div class="summary">
        <span>合计</span>
        <span class="summary-price">{{ formatMoney(totalPrice) }}</span>
      </div>
    </div>

    <div class="section">
      <div class="section-title">备注</div>
      <el-input v-model="note" placeholder="可输入备注要求" />
    </div>

    <div v-if="takeMode === 'takeAway'" class="section">
      <div class="section-title">预定时间</div>
      <MobileDateTimePicker v-model="reservationTime" />
    </div>

    <div class="section">
      <div class="section-title">支付方式</div>
      <div class="pay-methods">
        <button class="pay-btn wechat" :class="{ active: payMethod === 'wechat' }" @click="payMethod = 'wechat'">微信支付</button>
        <button class="pay-btn alipay" :class="{ active: payMethod === 'alipay' }" @click="payMethod = 'alipay'">支付宝</button>
      </div>
    </div>

    <div class="bottom-bar">
      <div class="bottom-total">{{ formatMoney(totalPrice) }}</div>
      <el-button type="primary" class="bottom-pay" :disabled="cartItems.length === 0" @click="payNow">立即支付</el-button>
    </div>
  </div>
</template>

<style scoped>
.checkout {
  --primary: #7FB8A3;
  --text-main: #2D3E4F;
  --text-sub: #5A6D7C;
  --text-muted: #8FA3B2;
  --bg-white: #ffffff;
  --bg-page: #F5FAF8;
  --border-color: #D8E8E0;
  padding-top: 20px;
  background: var(--bg-page);
  min-height: 100vh;
}

.section {
  background: var(--bg-white);
  border-radius: 12px;
  padding: 16px 12px 12px 12px;
  box-shadow: 0 6px 14px rgba(163, 205, 187, 0.1);
  margin-bottom: 12px;
  margin-top: 0;
}

.section-title {
  font-size: 14px;
  font-weight: 800;
  color: var(--text-main);
  margin-bottom: 10px;
}

.cart-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.cart-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.item-img {
  width: 60px;
  height: 60px;
  border-radius: 10px;
  object-fit: cover;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-name {
  font-size: 14px;
  font-weight: 800;
  color: var(--text-main);
}

.item-desc {
  margin-top: 4px;
  font-size: 12px;
  color: var(--text-muted);
}

.item-qty {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.qty-btn {
  width: 26px;
  height: 26px;
  border-radius: 999px;
  border: none;
  font-size: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--border-color);
  color: #606266;
}

.qty-btn.primary {
  background: var(--primary);
  color: #fff;
}

.qty {
  min-width: 16px;
  text-align: center;
  font-size: 12px;
  font-weight: 700;
  color: var(--text-main);
}

.item-price {
  width: 80px;
  text-align: right;
  color: rgb(207, 167, 181);
  font-weight: 800;
}

.summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
  font-size: 14px;
  color: var(--text-sub);
}

.summary-price {
  color: rgb(207, 167, 181);
  font-size: 18px;
  font-weight: 900;
}

.pay-methods {
  display: flex;
  gap: 10px;
}

.pay-btn {
  flex: 1;
  height: 42px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  background: #f8f9fb;
  color: var(--text-sub);
  font-weight: 700;
}

.pay-btn.wechat.active {
  background: #e6f7ee;
  color: #34c759;
  border-color: #b3e8c8;
}

.pay-btn.alipay.active {
  background: #e6f0ff;
  color: #549bde;
  border-color: #b3d1ff;
}

.bottom-bar {
  position: sticky;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px;
  background: #ffffff;
  box-shadow: 0 -8px 16px rgba(0, 0, 0, 0.04);
  border-radius: 12px;
}

.bottom-total {
  font-size: 18px;
  font-weight: 900;
  color: rgb(207, 167, 181);
}
.bottom-pay.el-button--primary {
  height: 42px;
  padding: 0 18px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 800;
  background-color: rgb(207, 167, 181) !important;
  border-color: rgb(207, 167, 181) !important;
  color: #ffffff !important;
}

.bottom-pay.el-button--primary:hover {
  background-color: #c798b2 !important;
  border-color: #c2a1b7 !important;
  opacity: 1 !important;
}
</style>