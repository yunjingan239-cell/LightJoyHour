<script setup lang="ts">
import { computed, ref, watch, nextTick, onMounted, onUnmounted, onActivated } from 'vue'
import type { Category } from '@/types'

const props = defineProps<{
  categories: Category[]
  activeCategoryId: string
}>()

defineEmits<{
  (e: 'select', id: string): void
}>()

const asideRef = ref<HTMLElement | null>(null)
const itemRefMap = ref<Map<string, HTMLElement>>(new Map())

const sliderStyle = ref<{ top: string; height: string }>({
  top: '0px',
  height: '0px'
})

const sidebarRows = computed(() => [
  { id: 'all', name: '全部' },
  ...props.categories.map((c) => ({ id: c.id, name: c.name }))
])

function setItemRef(el: unknown, id: string) {
  const map = itemRefMap.value
  if (el instanceof HTMLElement) {
    map.set(id, el)
  } else if (el == null) {
    map.delete(id)
  }
}

/** 同步滑块与当前选中项几何（避免高度为 0 时变成一条横线） */
function syncSliderFromDom() {
  const aside = asideRef.value
  const el = itemRefMap.value.get(props.activeCategoryId)
  if (!aside || !el) return false
  const top = el.offsetTop
  const height = el.offsetHeight
  if (height < 8) return false
  sliderStyle.value = {
    top: `${top}px`,
    height: `${height}px`
  }
  return true
}

function updateSliderPosition() {
  nextTick(() => {
    if (syncSliderFromDom()) return
    let tries = 0
    const retry = () => {
      if (syncSliderFromDom() || tries++ > 12) return
      requestAnimationFrame(retry)
    }
    requestAnimationFrame(retry)
  })
}

/** 从其它页返回（keep-alive 激活）时布局尚未稳定，双 rAF 后再量一次 */
function syncSliderAfterVisible() {
  nextTick(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!syncSliderFromDom()) updateSliderPosition()
      })
    })
  })
}

watch(
  [() => props.activeCategoryId, sidebarRows],
  () => updateSliderPosition(),
  { flush: 'post', deep: true }
)

let resizeRaf = 0
function onWindowResize() {
  cancelAnimationFrame(resizeRaf)
  resizeRaf = requestAnimationFrame(() => {
    syncSliderFromDom() || updateSliderPosition()
  })
}

let asideResizeObserver: ResizeObserver | null = null

onMounted(() => {
  updateSliderPosition()
  window.addEventListener('resize', onWindowResize)
  nextTick(() => {
    const aside = asideRef.value
    if (!aside || typeof ResizeObserver === 'undefined') return
    asideResizeObserver = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf)
      resizeRaf = requestAnimationFrame(() => {
        syncSliderFromDom() || updateSliderPosition()
      })
    })
    asideResizeObserver.observe(aside)
  })
})

onActivated(() => {
  syncSliderAfterVisible()
})

onUnmounted(() => {
  window.removeEventListener('resize', onWindowResize)
  asideResizeObserver?.disconnect()
  asideResizeObserver = null
  cancelAnimationFrame(resizeRaf)
})
</script>

<template>
  <aside ref="asideRef" class="left">
    <div class="cate-slider" :style="sliderStyle">
      <div class="cate-slider-bg" />
      <div class="cate-slider-bar" />
    </div>

    <div
      v-for="row in sidebarRows"
      :key="row.id"
      :ref="(el) => setItemRef(el, row.id)"
      class="cate"
      :class="{ active: row.id === activeCategoryId }"
      @click="$emit('select', row.id)"
    >
      {{ row.name }}
    </div>
  </aside>
</template>

<style scoped>
.left {
  position: relative;
  width: 92px;
  flex-shrink: 0;
  background: var(--bg-white);
  border-right: 1px solid #f0f0f0;
  padding: 8px 0 20px;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

/* 与 BottomNavigation 的 .nav-slider 一致的过渡曲线 */
.cate-slider {
  position: absolute;
  left: 0;
  right: 0;
  z-index: 0;
  pointer-events: none;
  transition:
    top 0.4s cubic-bezier(0.4, 0, 0.2, 1),
    height 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.cate-slider-bg {
  position: absolute;
  inset: 0;
  background: #fff8fa;
}

.cate-slider-bar {
  position: absolute;
  left: 0;
  top: 50%;
  width: 4px;
  height: 20px;
  transform: translateY(-50%);
  border-radius: 0 999px 999px 0;
  background: linear-gradient(180deg, #e8c4cf 0%, #cfa7b5 100%);
}

.cate {
  position: relative;
  z-index: 1;
  padding: 14px 16px;
  font-size: 13px;
  color: #666a73;
  line-height: 1.3;
  text-align: center;
  cursor: pointer;
  transition:
    color 0.3s ease,
    font-weight 0.3s ease;
}

.cate.active {
  color: #cfa7b5;
  font-weight: 700;
}

@media (max-width: 360px) {
  .left {
    width: 86px;
  }
}
</style>
