<script setup lang="ts">
import StatsCard from './StatsCard.vue'

interface StatItem {
  title: string
  value: string
  icon: string
}

defineProps<{
  stats: StatItem[]
}>()

</script>

<template>
  <div class="stats-container">
    <StatsCard
      v-for="(stat, index) in stats"
      :key="index"
      :icon="stat.icon"
      :value="stat.value"
      :title="stat.title"
    />
  </div>
</template>

<style scoped>
.stats-container {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  margin-top: 16px;
  margin-bottom: 16px;
  position: relative;
  z-index: 999;
  padding: 0 4px;
  box-sizing: border-box;
}

@media (max-width: 768px) {
  .stats-container {
    grid-template-columns: repeat(2, 1fr);
    gap: 6px;
    padding: 0 4px;
  }
  .stat-value {
    font-size: 16px;
  }
  .stat-title {
    font-size: 11px;
  }
}
</style>