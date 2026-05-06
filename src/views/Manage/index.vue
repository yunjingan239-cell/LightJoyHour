<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import ManageHeader from './components/ManageHeader.vue'
import TableManage from './components/table/index.vue'
import MenuExpand from './components/food/index.vue'
import Overview from './components/overview/index.vue'


const route = useRoute()
const activeNav = ref((route.query.active as string) || 'overview')

const handleNavChange = (id: string) => {
  activeNav.value = id
}

</script>

<template>
  <div class="profile-page">
    <ManageHeader :active-nav="activeNav" @nav-change="handleNavChange" />
    <div class="content">
      <!-- 数据总览 -->
      <template v-if="activeNav === 'overview'">
        <Overview />
      </template>
      <!-- 餐桌管理 -->
      <template v-else-if="activeNav === 'table'">
        <TableManage />
      </template>
      <!-- 菜品拓展 -->
      <template v-else-if="activeNav === 'menu'">
        <MenuExpand />
      </template>
      <!-- 其他页面显示"敬请期待" -->
      <template v-else>
        <div class="coming-soon">
          <h1>敬请期待</h1>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.profile-page {
  --m-primary: #928DA8;      /* 冷烟紫：用于主要强调和头部渐变 */
  --m-green: #A3CDBB;        /* 莫兰迪绿：用于辅助和次级标签 */
  --m-rose: #B88B8D;         /* 暖豆沙粉：用于数据卡片图标点缀 */
  --m-bg: #F4F9F7;           /* 奶绿色：全局大背景，通透干净 */

  background: var(--m-bg);   
  display: flex;
  flex-direction: column;
}

.content {
  flex: 1;
  padding: 0px 8px;
  padding-bottom: 80px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-top: 0px;
}

.coming-soon {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.coming-soon h1 {
  font-size: 24px;
  font-weight: 600;
  color: var(--m-primary); 
}

:deep(.header), :deep(.manage-header), :deep(.top-bg) {
  background: linear-gradient(180deg, var(--m-primary) 0%, rgba(163, 205, 187, 0.8) 60%, transparent 100%) !important;
}

:deep(.icon-box), :deep(.data-icon) {
  background-color: var(--m-rose) !important;
  color: #ffffff !important;
}

:deep(.nav-item.active), :deep(.tab.active) {
  color: var(--m-primary) !important;
}
:deep(.nav-item.active::after), :deep(.tab.active::after) {
  background-color: var(--m-primary) !important;
}
:deep(.date-btn.active) {
  background-color: var(--m-primary) !important;
  color: #ffffff !important;
}

:deep(.rank-num), :deep(.index-box) {
  background-color: var(--m-green) !important;
  color: #ffffff !important;
}

:deep(.highlight-text) {
  color: var(--m-primary) !important;
}
</style>