<script setup lang="ts">
interface Props {
  notes?: string
}

defineProps<Props>()
</script>

<template>
  <!-- 订单备注 -->
  <div class="order-notes-section">
    <div class="notes-header">
      <span class="section-title">订单备注</span>
    </div>
    <div class="notes-content">
      <div v-if="notes" class="notes-text">
        {{ notes }}
      </div>
      <div v-else class="no-notes">
        <el-icon class="notes-icon"><ele-EditPen /></el-icon>
        <span>暂无备注信息</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.order-notes-section {
  background: #ffffff;
  margin-bottom: 8px;
}

.notes-header {
  padding: 16px 16px 12px;
  border-bottom: 1px solid #f2f3f5;
}

.notes-content {
  padding: 16px;
}

.notes-text {
  font-size: 14px;
  color: #1f2329;
  line-height: 1.5;
  padding: 12px;
  background: rgba(146, 141, 168, 0.05);
  border-radius: 8px;
  border-left: 3px solid var(--primary);
}

.no-notes {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 20px;
  color: #9aa0a6;
  font-size: 14px;
}

.notes-icon {
  font-size: 16px;
  color: #9aa0a6;
}

.section-title {
  font-size: 16px;
  font-weight: 800;
  color: #1f2329;
}
</style>
