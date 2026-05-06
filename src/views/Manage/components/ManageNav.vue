<script setup lang="ts">
import { ref } from 'vue'

const activeNav = ref('overview')

const navItems = [
  { id: 'overview', label: '数据总览' },
  { id: 'table', label: '餐桌管理' },
  { id: 'menu', label: '菜品拓展' }
]

const handleNavClick = (id: string) => {
  activeNav.value = id
}
</script>

<template>
  <div class="nav-container">
    <div class="nav-items">
      <div 
        v-for="item in navItems" 
        :key="item.id"
        :class="['nav-item', { active: activeNav === item.id }]"
        @click="handleNavClick(item.id)"
      >
        {{ item.label }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.nav-container {
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 4px 16px rgba(146, 141, 168, 0.08); /* 换成冷烟紫淡阴影 */
  margin: 0 16px;
  overflow: hidden;
}

.nav-items {
  display: flex;
  justify-content: space-around;
  align-items: center;
  height: 48px;
  position: relative;
}

.nav-item {
  flex: 1;
  text-align: center;
  font-size: 14px;
  font-weight: 500;
  color: #70758F; 
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-item:hover {
  color: #928DA8; 
}

.nav-item.active {
  color: #928DA8;
  font-weight: 700;
}

.nav-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 25%;
  width: 50%;
  height: 3px;
  background: #928DA8; 
  border-radius: 3px 3px 0 0;
}
</style>