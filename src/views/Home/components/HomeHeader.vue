<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import HomeNavbar from './HomeNavbar.vue'
import RecommendationCarousel from './RecommendationCarousel.vue'
import type { Shop, TabKey, Dish, UserRole } from '@/types'
import { useOrderStore } from '@/stores/order'
import { useCartStore } from '@/stores/cart'

const router = useRouter()
const orderStore = useOrderStore()
const cartStore = useCartStore()

const props = defineProps<{
  shop: Shop
  activeTab: TabKey
  recommendDishes?: Dish[]
  quantities: Record<number, number>
  currentRole?: UserRole
}>()

const emit = defineEmits<{
  (e: 'update:activeTab', value: TabKey): void
  (e: 'add-to-cart', dish: Dish): void
  (e: 'inc', dishId: number): void
  (e: 'dec', dishId: number): void
  (e: 'openDetail', dish: Dish): void
  (e: 'edit', dish: Dish): void
}>()

onMounted(() => {
  orderStore.initialize()
})

const goToSearch = () => {
  router.push('/find')
}

</script>

<template>
  <div class="top">
    <div class="top-bar">
      <div class="brand">{{ shop.name }}</div>
      <div class="actions">
        <button class="top-icon" type="button" aria-label="搜索" @click.stop="goToSearch">
          <el-icon class="top-icon-inner"><ele-Search /></el-icon>
        </button>
      </div>
    </div>

    <div class="shop-card">
      <div class="shop-main">
        <div class="shop-name">{{ shop.name }}</div>
        <div class="shop-table">A01</div>
        <div class="shop-sub">
          <span class="status-dot"></span>
          <span class="hours">{{ shop.businessHours }}</span>
        </div>
      </div>
      <div class="shop-tag">{{ shop.takeMode }}</div>
    </div>

    <RecommendationCarousel v-if="recommendDishes" :recommend-dishes="recommendDishes" :quantities="quantities" :current-role="currentRole"
      @inc="$emit('inc', $event)" @dec="$emit('dec', $event)"
      @open-detail="$emit('openDetail', $event)" @edit="$emit('edit', $event)" />
    <HomeNavbar :active-tab="activeTab" @update:active-tab="$emit('update:activeTab', $event)" />
  </div>
</template>

<style scoped>
.top {
  position: relative;
  padding: 18px 0 0;
}

.top::before {
  content: '';
  position: absolute;
  inset: -10px -10px auto -10px;
  height: 170px;
  background: linear-gradient(180deg, #A3CDBB 0%, rgba(163, 205, 187, 0.6) 50%, rgb(255, 255, 255) 100%);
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

.brand {
  color: var(--bg-white);
  font-size: 20px;
  font-weight: 800;
  letter-spacing: 0.5px;
}

.actions {
  display: flex;
  gap: 12px;
}

.top-icon {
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
}

.top-icon-inner {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.top-icon-inner :deep(svg) {
  width: 18px;
  height: 18px;
  color: var(--bg-white);
}

.top-icon:active {
  background: rgba(255, 255, 255, 0.24);
}

.shop-card {
  margin: 10px 16px 0;
  background: var(--bg-white);
  border-radius: 14px;
  padding: 14px;
  box-shadow: 0 10px 18px rgba(0, 0, 0, 0.12);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  position: relative;
  z-index: 1;
}

.shop-name {
  font-size: 16px;
  font-weight: 800;
  color: var(--text-main);
}

.shop-table {
  font-size: 14px;
  font-weight: 600;
  color: var(--primary);
  margin-top: 4px;
}

.shop-sub {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
  color: var(--text-sub);
  font-size: 12px;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: #89BEA7;
  display: inline-block;
}

.shop-tag {
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--primary);
  color: var(--bg-white);
  font-size: 12px;
  white-space: nowrap;
}
</style>
