<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'

const props = defineProps<{
  src: string
  alt: string
  width?: string | number
  height?: string | number
  className?: string
}>()

const isLoaded = ref(false)
const isError = ref(false)
const imgRef = ref<HTMLImageElement | null>(null)
const observer = ref<IntersectionObserver | null>(null)
const isVisible = ref(false)

const handleIntersection = (entries: IntersectionObserverEntry[]) => {
  const entry = entries[0]
  if (entry.isIntersecting) {
    isVisible.value = true
    if (observer.value) {
      observer.value.unobserve(entry.target)
    }
  }
}

const handleLoad = () => {
  isLoaded.value = true
}

const handleError = () => {
  isError.value = true
  isLoaded.value = true
}

onMounted(() => {
  if ('IntersectionObserver' in window && imgRef.value) {
    observer.value = new IntersectionObserver(handleIntersection, {
      rootMargin: '200px'
    })
    observer.value.observe(imgRef.value)
  } else {
    isVisible.value = true
  }
})

onUnmounted(() => {
  if (observer.value && imgRef.value) {
    observer.value.unobserve(imgRef.value)
  }
})

const containerStyle = computed(() => ({
  width: props.width || 'auto',
  height: props.height || 'auto'
}))
</script>

<template>
  <div 
    ref="imgRef"
    class="lazy-image-container"
    :class="[className, { 'image-loaded': isLoaded }]"
    :style="containerStyle"
  >
    <!-- 骨架屏占位符 -->
    <div v-if="!isLoaded && isVisible" class="skeleton-wrapper">
      <div class="skeleton-background"></div>
      <div class="skeleton-shimmer">
        <div class="shimmer-wave"></div>
      </div>
      <div class="skeleton-pulse"></div>
    </div>
    
    <!-- 错误占位符 -->
    <div v-if="isError" class="error-placeholder">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M20 6L9 17l-5-5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <span class="error-text">图片加载失败</span>
    </div>
    
    <!-- 实际图片 -->
    <img 
      v-if="isVisible"
      :src="src" 
      :alt="alt" 
      class="lazy-image" 
      :class="{ 'fade-in': isLoaded }"
      loading="lazy"
      @load="handleLoad"
      @error="handleError"
    />
    
    <!-- 加载完成遮罩 -->
    <div v-if="isLoaded" class="load-complete-overlay"></div>
  </div>
</template>

<style scoped>
.lazy-image-container {
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%);
  border-radius: inherit;
}

.lazy-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transform: scale(1.05);
  transition: opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.lazy-image.fade-in {
  opacity: 1;
  transform: scale(1);
}

/* 骨架屏样式 */
.skeleton-wrapper {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  border-radius: inherit;
}

.skeleton-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(90deg, 
    #f0f0f0 25%, 
    #e8e8e8 50%, 
    #f0f0f0 75%
  );
  background-size: 200% 100%;
}

.skeleton-shimmer {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
}

.shimmer-wave {
  position: absolute;
  top: 0;
  left: -100%;
  width: 200%;
  height: 100%;
  background: linear-gradient(90deg, 
    transparent 0%, 
    rgba(255, 255, 255, 0.4) 50%, 
    transparent 100%
  );
  animation: shimmer 2s infinite linear;
}

@keyframes shimmer {
  0% {
    left: -100%;
  }
  100% {
    left: 100%;
  }
}

.skeleton-pulse {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(ellipse at center, 
    rgba(255, 255, 255, 0.3) 0%, 
    transparent 70%
  );
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 0.3;
    transform: scale(1);
  }
  50% {
    opacity: 0.6;
    transform: scale(1.02);
  }
}

/* 加载完成遮罩 */
.load-complete-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.4) 0%,
    transparent 50%,
    rgba(255, 255, 255, 0.2) 100%
  );
  animation: completeFlash 0.6s ease-out forwards;
  pointer-events: none;
}

@keyframes completeFlash {
  0% {
    opacity: 1;
    transform: translateX(-100%);
  }
  100% {
    opacity: 0;
    transform: translateX(100%);
  }
}

/* 错误占位符 */
.error-placeholder {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  color: #999;
}

.error-text {
  margin-top: 8px;
  font-size: 12px;
}
</style>
