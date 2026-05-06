<script setup lang="ts">
import { watch, ref } from 'vue'
import CategorySidebar from './CategorySidebar.vue'
import DishList from './DishList.vue'
import type { Category, Dish } from '@/types'
import { UserRole } from '@/types'

const props = defineProps<{
  categories: Category[]
  activeCategoryId: string
  filteredDishes: Dish[]
  quantities: Record<number, number>
  currentRole?: UserRole
}>()

const emit = defineEmits<{
  (e: 'selectCategory', id: string): void
  (e: 'inc', id: number): void
  (e: 'dec', id: number): void
  (e: 'openDetail', dish: Dish): void
  (e: 'edit', dish: Dish): void
}>()

const rightRef = ref<HTMLElement | null>(null)

watch(
  () => props.activeCategoryId,
  () => {
    if (rightRef.value) {
      rightRef.value.scrollTop = 0
    }
  }
)
</script>

<template>
  <div class="content">
    <CategorySidebar :categories="categories" :active-category-id="activeCategoryId"
      @select="emit('selectCategory', $event)" />

    <section ref="rightRef" class="right">
      <Transition name="dish-list-fade" mode="out-in">
        <div :key="activeCategoryId" class="dish-list-wrap">
          <DishList :filtered-dishes="filteredDishes" :quantities="quantities" :current-role="currentRole"
            @inc="emit('inc', $event)" @dec="emit('dec', $event)" @open-detail="emit('openDetail', $event)"
            @edit="emit('edit', $event)" />
        </div>
      </Transition>
    </section>
  </div>
</template>

<style scoped>
.content {
  display: flex;
  height: calc(100vh - 260px);
  overflow: hidden;
  padding-top: 8px;
}

.right {
  flex: 1;
  background: var(--bg-page);
  padding: 12px;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  height: 100%;
  min-width: 0;
}

.dish-list-wrap {
  min-height: min-content;
}

/* 与底部导航滑块同曲线，列表整体进入 */
.dish-list-fade-enter-active,
.dish-list-fade-leave-active {
  transition:
    opacity 0.28s cubic-bezier(0.4, 0, 0.2, 1),
    transform 0.38s cubic-bezier(0.4, 0, 0.2, 1);
}

.dish-list-fade-enter-from {
  opacity: 0;
  transform: translateX(14px);
}

.dish-list-fade-leave-to {
  opacity: 0;
  transform: translateX(-10px);
}
</style>
