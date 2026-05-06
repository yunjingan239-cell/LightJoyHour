<script setup lang="ts">
import { ref, watch, computed, onMounted, onUnmounted, onUpdated, nextTick } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import type { TabKey } from '@/types'
import { UserRole } from '@/types'
import { useAppStore } from '@/stores/app'
import { Plus } from '@element-plus/icons-vue'

const router = useRouter()
const appStore = useAppStore()
const { currentRole } = storeToRefs(appStore)

const showMerchantActions = computed(
  () =>
    currentRole.value === UserRole.MERCHANT ||
    currentRole.value === UserRole.ADMIN
)

const props = defineProps<{
  activeTab: TabKey
}>()

defineEmits<{
  (e: 'update:activeTab', value: TabKey): void
}>()

const tabsNavRef = ref<HTMLElement | null>(null)
const tabOrderRef = ref<HTMLElement | null>(null)
const tabMerchantRef = ref<HTMLElement | null>(null)
const indicatorX = ref(0)
const INDICATOR_W = 36

const updateIndicator = () => {
  nextTick(() => {
    const nav = tabsNavRef.value
    const el = props.activeTab === 'order' ? tabOrderRef.value : tabMerchantRef.value
    if (!nav || !el) return
    const navRect = nav.getBoundingClientRect()
    const elRect = el.getBoundingClientRect()
    indicatorX.value = elRect.left - navRect.left + (elRect.width - INDICATOR_W) / 2
  })
}

let ro: ResizeObserver | null = null

onMounted(() => {
  updateIndicator()
  window.addEventListener('resize', updateIndicator)
  if (typeof ResizeObserver !== 'undefined' && tabsNavRef.value) {
    ro = new ResizeObserver(() => updateIndicator())
    ro.observe(tabsNavRef.value)
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', updateIndicator)
  ro?.disconnect()
})

watch(() => props.activeTab, updateIndicator)
onUpdated(() => {
  nextTick(updateIndicator)
})

const goToAddDish = () => {
  router.push('/manage/add-dish')
}
</script>

<template>
  <div class="tabs">
    <div ref="tabsNavRef" class="tabs-nav">
      <div
        ref="tabOrderRef"
        class="tab"
        :class="{ active: activeTab === 'order' }"
        @click="$emit('update:activeTab', 'order')"
      >
        点单
      </div>
      <div
        ref="tabMerchantRef"
        class="tab"
        :class="{ active: activeTab === 'merchant' }"
        @click="$emit('update:activeTab', 'merchant')"
      >
        商家
      </div>
      <div
        class="tab-indicator"
        :style="{ transform: `translateX(${indicatorX}px)`, width: `${INDICATOR_W}px` }"
        aria-hidden="true"
      />
    </div>
    <button
      v-if="showMerchantActions"
      class="add-dish-btn"
      type="button"
      @click="goToAddDish"
    >
      <el-icon><Plus /></el-icon>
      <span>添加菜品</span>
    </button>
  </div>
</template>

<style scoped>
.tabs {
  display: flex;
  gap: 32px;
  padding: 12px 16px 0;
  padding-left: 0;
  position: relative;
  z-index: 1;
  margin: 0 16px;
  margin-left: 12px;
  border-bottom: 1px solid #E8E8E8;
  align-items: center;
}

.tabs-nav {
  display: flex;
  gap: 32px;
  position: relative;
  align-items: flex-start;
  flex-shrink: 0;
}

.tab {
  position: relative;
  padding: 8px 4px 10px;
  color: #999;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  user-select: none;
}

.tab.active {
  color: #CFA7B5;
}

.tab-indicator {
  position: absolute;
  left: 0;
  bottom: 0;
  height: 3px;
  border-radius: 999px;
  background: linear-gradient(135deg, #E8C4CF 0%, #CFA7B5 100%);
  transition: transform 0.38s cubic-bezier(0.34, 1.2, 0.64, 1);
  pointer-events: none;
}

.add-dish-btn {
  margin-left: auto;
  margin-right: -30px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: linear-gradient(135deg, #CFA7B5 0%, #DFB5C1 100%);
  color: #FFFFFF;
  border: none;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(207, 167, 181, 0.3);
}

.add-dish-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(207, 167, 181, 0.4);
}

.add-dish-btn:active {
  transform: scale(0.98);
}

.add-dish-btn :deep(svg) {
  width: 14px;
  height: 14px;
}

.add-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  background: var(--primary);
  color: white;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.add-btn:hover {
  background: #c498a5;
}

.add-btn:active {
  background: #b98996;
}

.add-btn :deep(svg) {
  width: 14px;
  height: 14px;
}
</style>