<script setup lang="ts">
import { 
  UserFilled, TrendCharts, ShoppingCart, Clock 
} from '@element-plus/icons-vue'

defineProps<{
  icon: string
  value: string
  title: string
}>()

</script>

<template>
  <div class="stat-card">
    <div class="stat-icon">
      <el-icon :size="18">
        <UserFilled v-if="icon === 'UserFilled'" />
        <TrendCharts v-else-if="icon === 'TrendCharts'" />
        <ShoppingCart v-else-if="icon === 'ShoppingCart'" />
        <Clock v-else-if="icon === 'Clock'" />
        <UserFilled v-else />
      </el-icon>
    </div>
    <div class="stat-content">
      <div class="stat-value">{{ value }}</div>
      <div class="stat-title">{{ title }}</div>
    </div>
  </div>
</template>

<style scoped>
.stat-card {
  background: #ffffff;
  border-radius: 10px;
  padding: 12px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
  display: flex;
  align-items: center;
  gap: 10px;
  overflow: hidden;
  transition: transform 0.3s, box-shadow 0.3s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  background: #B88B8D;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  flex-shrink: 0;
}

.stat-content {
  flex: 1;
  min-width: 0;
}

.stat-value {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stat-title {
  font-size: 12px;
  color: #666;
  margin-top: 2px;
  font-weight: 400;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>