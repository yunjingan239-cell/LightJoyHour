<script setup lang='ts'>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElDrawer, ElIcon, ElBadge, ElEmpty, ElMessageBox } from 'element-plus'
import { ShoppingBag, ArrowLeft } from '@element-plus/icons-vue'
import type { Dish } from '@/types'

const router = useRouter()

const props = defineProps<{
  quantities: Record<number, number>
  dishes: Dish[]
}>()

const drawerVisible = ref(false)

const cartItems = computed(() => {
  return Object.entries(props.quantities)
    .filter(([_, quantity]) => quantity > 0)
    .map(([dishId, quantity]) => {
      const dish = props.dishes.find(d => d.id === Number(dishId))
      return dish ? { ...dish, quantity } : null
    })
    .filter(Boolean) as (Dish & { quantity: number })[]
})

const totalCount = computed(() => {
  return Object.values(props.quantities).reduce((sum, n) => sum + n, 0)
})

const totalPrice = computed(() => {
  return cartItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
})

const formatMoney = (v: number) => `¥${v.toFixed(0)}`

const openCart = () => {
  drawerVisible.value = true
}

const goCheckout = () => {
  drawerVisible.value = false
  router.push('/checkout')
}

const goToOrder = (event: Event) => {
  event.stopPropagation()
  event.preventDefault()
  drawerVisible.value = false
  setTimeout(() => {
    router.push('/home')
  }, 200)
}

const emit = defineEmits<{
  (e: 'updateQuantity', dishId: number, quantity: number): void
}>()

const increaseQuantity = (dishId: number) => {
  const currentQuantity = props.quantities[dishId] || 0
  const newQuantity = currentQuantity + 1
  emit('updateQuantity', dishId, newQuantity)
}

const decreaseQuantity = (dishId: number) => {
  const currentQuantity = props.quantities[dishId] || 0
  if (currentQuantity > 1) {
    emit('updateQuantity', dishId, currentQuantity - 1)
  } else {
    emit('updateQuantity', dishId, 0)
  }
}

const clearCart = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要清空购物车吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: ''
      }
    )
    cartItems.value.forEach(item => {
      emit('updateQuantity', item.id, 0)
    })
  } catch {
    // 用户取消操作
  }
}
</script>

<template>
  <div class="shopping-cart">
    <button class="cart-btn" @click="openCart">
      <div class="cart-icon-wrapper">
        <ElIcon :size="22" class="cart-icon">
          <ShoppingBag />
        </ElIcon>
        <ElBadge v-if="totalCount > 0" :value="totalCount" class="cart-badge" />
      </div>
      <span class="cart-price" v-if="totalCount > 0">{{ formatMoney(totalPrice) }}</span>
    </button>

    <ElDrawer v-model="drawerVisible" direction="rtl" size="85%" class="cart-drawer" :show-close="false" :modal="true" :lock-scroll="true" :close-on-click-modal="false">
      <template #header>
        <div class="drawer-header">
          <button class="back-btn" @click="drawerVisible = false">
            <el-icon><ArrowLeft /></el-icon>
          </button>
          <span class="drawer-title">购物车</span>
          <span class="drawer-count" v-if="totalCount > 0">{{ totalCount }}件商品</span>
          <button class="clear-btn" @click="clearCart" v-if="totalCount > 0">清空</button>
        </div>
      </template>

      <div class="cart-content" v-if="cartItems.length > 0" @click.stop.prevent>
        <div class="cart-items">
          <div class="cart-item" v-for="item in cartItems" :key="item.id">
            <img :src="item.image" :alt="item.name" class="item-image" />
            <div class="item-info">
              <div class="item-name">{{ item.name }}</div>
              <div class="item-price">¥{{ item.price }}</div>
            </div>
            <div class="item-controls">
              <button class="qty-btn minus" @click="decreaseQuantity(item.id)">−</button>
              <span class="qty-value">{{ item.quantity }}</span>
              <button class="qty-btn plus" @click="increaseQuantity(item.id)">+</button>
            </div>
          </div>
        </div>

        <div class="cart-footer">
          <div class="total-info">
            <span class="total-label">合计</span>
            <span class="total-price">{{ formatMoney(totalPrice) }}</span>
          </div>
          <button class="checkout-btn" @click="goCheckout">去结算</button>
        </div>
      </div>

      <div class="empty-cart" v-else @click.stop.prevent>
        <div class="empty-content">
          <div class="empty-icon">
            <ElIcon :size="64" class="cart-empty-icon">
              <ShoppingBag />
            </ElIcon>
          </div>
          <div class="empty-title">购物车空空如也</div>
          <div class="empty-desc">快去挑选美味的轻食吧~</div>
          <button class="empty-btn" @click.stop="goToOrder">去点餐</button>
        </div>
      </div>
    </ElDrawer>
  </div>
</template>

<style scoped>
.shopping-cart {
  position: fixed; /* 固定定位，不跟随界面移动 */
  right: 20px; /* 改为右侧定位，避免计算复杂性 */
  bottom: 100px;
  z-index: 1001; /* 提高z-index，确保在底部导航栏之上 */
  pointer-events: none; /* 让容器本身不拦截事件 */
}

.cart-btn {
  pointer-events: auto; /* 让按钮恢复拦截事件 */
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  background: white;
  border: none;
  border-radius: 28px;
  box-shadow: 0 4px 16px rgba(127, 184, 163, 0.15);
  cursor: pointer;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  min-width: 60px; /* 确保最小宽度 */
  white-space: nowrap; /* 防止文字换行 */
}

.cart-btn:hover {
  box-shadow: 0 6px 20px rgba(127, 184, 163, 0.2);
}

.cart-btn:active {
  transform: scale(0.95);
}

.cart-icon-wrapper {
  position: relative;
  width: 40px;
  height: 40px;
  border-radius: 20px;
  background: linear-gradient(135deg, #7FB8A3 0%, #68A08C 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.cart-icon {
  color: white;
}

.cart-badge :deep(.el-badge__content) {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  background: linear-gradient(135deg, #E8A87C 0%, #D4956A 100%);
  border: 2px solid white;
  font-size: 10px;
  font-weight: 600;
  line-height: 14px;
}

.cart-price {
  font-size: 15px;
  font-weight: 700;
  color: #1a252f;
  margin-right: 4px;
}

.cart-drawer {
  --el-drawer-padding-primary: 0;
}

.cart-drawer :deep(.el-drawer__header) {
  padding: 12px 16px;
  margin-bottom: 0;
  border-bottom: none;
}

.cart-drawer :deep(.el-drawer__body) {
  padding: 0;
}

.cart-drawer :deep(.el-overlay) {
  z-index: 2000 !important;
  background: rgba(0, 0, 0, 0.4) !important;
}

.cart-drawer :deep(.el-drawer) {
  border-radius: 16px 0 0 16px;
  max-width: 500px; /* 限制抽屉最大宽度，适配手机预览 */
  margin: 0 auto; /* 居中显示 */
}

.drawer-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.back-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  pointer-events: auto;
}

.back-btn:hover {
  background: #e8e8e8;
  transform: scale(1.05);
}

.back-btn:active {
  transform: scale(0.95);
}

.back-btn .el-icon {
  font-size: 18px;
  color: #666;
}

.drawer-title {
  font-size: 16px;
  font-weight: 600;
  color: #2D3E4F;
}

.drawer-count {
  font-size: 13px;
  color: #7FB8A3;
  font-weight: 500;
}

.clear-btn {
  margin-left: auto;
  background: none;
  border: none;
  color: #8FA3B2;
  font-size: 13px;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 20px;
  transition: all 0.2s ease;
  pointer-events: auto;
}

.clear-btn:hover {
  color: #E8A87C;
  background: rgba(232, 168, 124, 0.1);
}

.clear-btn:active {
  transform: scale(0.95);
}

.cart-content {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 120px);
  margin-top: -8px;
}

.cart-items {
  flex: 1;
  overflow-y: auto;
  padding: 4px 16px 8px;
  min-height: 0;
}

.cart-footer {
  padding: 8px 16px;
  background: white;
  border-top: 1px solid #D8E8E0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-shrink: 0;
}

.cart-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid #f5f5f5;
}

.cart-item:first-child {
  padding-top: 0;
}

.cart-item:last-child {
  border-bottom: none;
}

.item-image {
  width: 56px;
  height: 56px;
  border-radius: 10px;
  object-fit: cover;
  flex-shrink: 0;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-name {
  font-size: 14px;
  font-weight: 600;
  color: #2D3E4F;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-price {
  font-size: 14px;
  font-weight: 700;
  color: rgb(207, 167, 181);
}

.item-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.qty-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  pointer-events: auto;
}

.qty-btn.minus {
  background: #f0f0f0;
  color: #666;
}

.qty-btn.minus:hover {
  background: #e0e0e0;
}

.qty-btn.plus {
  background: linear-gradient(135deg, #7FB8A3 0%, #68A08C 100%);
  color: white;
}

.qty-value {
  font-size: 15px;
  font-weight: 600;
  color: #2D3E4F;
  min-width: 24px;
  text-align: center;
}

.total-info {
  display: flex;
  flex-direction: column;
}

.total-label {
  font-size: 12px;
  color: #8FA3B2;
}

.total-price {
  font-size: 20px;
  font-weight: 700;
  color: rgb(207, 167, 181);
}

.checkout-btn {
  flex: 1;
  height: 36px;
  border-radius: 18px;
  font-size: 14px;
  font-weight: 600;
  background: linear-gradient(135deg, #7FB8A3 0%, #68A08C 100%);
  border: none;
  color: white;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(127, 184, 163, 0.3);
  transition: all 0.2s ease;
  pointer-events: auto;
}

.checkout-btn:hover {
  box-shadow: 0 6px 16px rgba(127, 184, 163, 0.4);
  transform: translateY(-2px);
}

.checkout-btn:active {
  transform: translateY(0);
  box-shadow: 0 2px 8px rgba(127, 184, 163, 0.3);
}

.empty-cart {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 120px);
  background: #ffffff;
  position: relative;
  z-index: 1;
  width: 100%;
  pointer-events: auto;
}

.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 40px 20px;
}

.empty-icon {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(127, 184, 163, 0.1) 0%, rgba(232, 168, 124, 0.1) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
  animation: bounce 2s ease-in-out infinite;
}

.cart-empty-icon {
  color: #7FB8A3;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

.empty-title {
  font-size: 18px;
  font-weight: 700;
  color: #2D3E4F;
  margin-bottom: 8px;
}

.empty-desc {
  font-size: 14px;
  color: #8FA3B2;
  margin-bottom: 32px;
}

.empty-btn {
  padding: 14px 40px;
  border-radius: 28px;
  background: linear-gradient(135deg, #7FB8A3 0%, #68A08C 100%);
  color: white;
  font-size: 15px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(127, 184, 163, 0.3);
  transition: all 0.3s ease;
}

.empty-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(127, 184, 163, 0.4);
}

@media (max-width: 480px) {
  .shopping-cart {
    right: 12px;
    bottom: 100px;
  }
  
  .cart-btn {
    padding: 10px 14px;
  }
  
  .cart-icon-wrapper {
    width: 36px;
    height: 36px;
    border-radius: 18px;
  }
}
</style>