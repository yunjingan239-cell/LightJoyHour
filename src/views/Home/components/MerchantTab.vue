<script setup lang="ts">
import type { Shop } from '@/types'

defineProps<{
  shop: Shop
}>()
</script>

<template>
  <div class="merchant">
    <div class="merchant-card">
      <div class="m-title">商家信息</div>
      <div class="m-row"><span class="k">店名</span><span class="v">{{ shop.name }}</span></div>
      <div class="m-row"><span class="k">营业时间</span><span class="v">{{ shop.businessHours }}</span></div>
      <div class="m-row"><span class="k">商家电话</span><span class="v">400-123-4567</span></div>
      <div class="m-row"><span class="k">配送/自提</span><span class="v">{{ shop.takeMode }}</span></div>
    </div>
  </div>
</template>

<style scoped>
.merchant {
  padding: 12px;
  max-height: calc(100vh - 300px);
  overflow-y: auto;
  height: calc(100vh - 300px);
}

.merchant-card {
  background: var(--bg-white);
  border-radius: 12px;
  padding: 12px;
  box-shadow: 0 6px 14px rgba(216, 86, 86, 0.06);
}

.m-title {
  font-size: 14px;
  font-weight: 800;
  color: var(--text-main);
  margin-bottom: 10px;
}

.m-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  font-size: 13px;
}

.m-row+.m-row {
  border-top: 1px solid var(--border-color);
}

.k {
  color: var(--text-sub);
}

.v {
  color: var(--text-main);
  font-weight: 600;
}
</style>
