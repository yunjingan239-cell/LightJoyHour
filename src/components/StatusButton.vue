<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  status?: 'total' | 'available' | 'busy' | 'default'
  icon?: any
  size?: 'small' | 'medium' | 'large'
}

const props = withDefaults(defineProps<Props>(), {
  status: 'default',
  size: 'medium'
})

const classes = computed(() => {
  const baseClass = 'status-btn'
  const sizeClass = `status-btn--${props.size}`
  const statusClass = `status-btn--${props.status}`
  
  return `${baseClass} ${sizeClass} ${statusClass}`
})

const iconSize = computed(() => {
  switch (props.size) {
    case 'small': return 18
    case 'large': return 28
    default: return 24
  }
})
</script>

<template>
  <div :class="classes">
    <slot>
      <component v-if="icon" :is="icon" :size="iconSize" />
    </slot>
  </div>
</template>

<style scoped>
.status-btn {
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.status-btn--small {
  width: 36px;
  height: 36px;
}

.status-btn--medium {
  width: 48px;
  height: 48px;
}

.status-btn--large {
  width: 56px;
  height: 56px;
}

.status-btn--total {
  background: rgb(212, 231, 224);
  color: #6b7280;
}

.status-btn--available {
  background: rgb(212, 231, 224);
  color: #6b7280;
}

.status-btn--busy {
  background: rgb(212, 231, 224);
  color: #6b7280;
}

.status-btn--default {
  background: rgb(212, 231, 224);
  color: #6b7280;
}

.status-btn svg {
  flex-shrink: 0;
}
</style>
