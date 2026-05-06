<script setup lang="ts">
import LazyImage from '@/components/LazyImage.vue'

interface OrderItem {
  id: number
  name: string
  quantity: number
  price: number
  image?: string
}

interface MenuItem {
  id: number
  name: string
  status: string
  image: string
}

interface Props {
  orderItems?: OrderItem[]
  menuItems: MenuItem[]
  getMenuItemInfo: (itemId: number) => MenuItem | undefined
  formatMoney: (v: number) => string
}

defineProps<Props>()
</script>

<template>
  <div class="items-section">
    <div class="section-header">
      <span class="section-title">商品</span>
    </div>
    <div class="item-list">
      <div v-for="item in (orderItems || [])" :key="item.id" class="item">
        <LazyImage 
          :src="getMenuItemInfo(item.id)?.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=60'" 
          :alt="item.name" 
          class="item-img" 
          width="60px" 
          height="60px"
        />
        <div class="item-info">
          <div class="item-name">{{ getMenuItemInfo(item.id)?.name || item.name }}</div>
          <div class="item-desc">{{ getMenuItemInfo(item.id)?.status === 'outOfStock' ? '售罄' : '' }}</div>
          <div class="item-qty">x{{ item.quantity }}</div>
        </div>
        <div class="item-price">{{ formatMoney(item.price) }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.items-section {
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

.item-list {
  padding: 0 16px;
}

.item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px solid #f2f3f5;
}

.item:last-child {
  border-bottom: none;
}

.item-img {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  object-fit: cover;
}

.item-info {
  flex: 1;
}

.item-name {
  font-size: 14px;
  font-weight: 600;
  color: #1f2329;
  margin-bottom: 4px;
}

.item-qty {
  font-size: 12px;
  color: #9aa0a6;
}

.item-price {
  font-size: 14px;
  font-weight: 600;
  color: rgb(207, 167, 181);
}
</style>