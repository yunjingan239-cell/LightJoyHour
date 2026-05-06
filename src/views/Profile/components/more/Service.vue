<template>
  <div class="service-page">
    <div class="header">
    <div class="back-btn" @click="goBack">
      <BackIcon />
    </div>
    <h1 class="title">服务协议</h1>
    <div class="placeholder"></div>
  </div>
    <div class="content">
      <Loading v-if="loading" :fullscreen="false" mode="overlay" />
      <template v-else>
        <div 
          v-for="(protocol, index) in protocols" 
          :key="protocol.id" 
          class="protocol-item animate-slide-up" 
          :style="{ animationDelay: `${0.1 + index * 0.1}s` }"
        >
          <div class="protocol-info">
            <h3>{{ protocol.title }}</h3>
            <p>更新于: {{ protocol.updateTime }}</p>
          </div>
          <el-icon class="arrow"><ArrowRight /></el-icon>
        </div>
        <div v-if="protocols.length === 0" class="empty-state">
          <p>暂无协议信息</p>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRight } from '@element-plus/icons-vue'
import BackIcon from '@/components/BackIcon.vue'
import Loading from '@/components/Loading.vue'
import { getProtocols } from '@/api/move/profile'

const router = useRouter()
interface Protocol {
  id: number
  title: string
  updateTime: string
}
const protocols = ref<Protocol[]>([])
const loading = ref(true)

const goBack = () => {
  router.back()
}

onMounted(async () => {
  try {
    const res: any = await getProtocols()
    if (res && res.code === 200 && res.data) {
      protocols.value = res.data.protocols
    }
  } catch (error) {
    console.error('获取协议列表失败:', error)
  } finally {
    loading.value = false
  }
  window.scrollTo({ top: 0, behavior: 'smooth' })
})
</script>

<style scoped>
.service-page {
  min-height: 100vh;
  background-color: #F4F9F7;
  padding-bottom: 80px;
}

.header {
  position: sticky;
  top: 0;
  display: flex;
  align-items: center;
  height: 64px;
  padding: 0 16px;
  background-color: #ffffff;
  z-index: 10;
  border-bottom: 1px solid rgba(163, 205, 187, 0.15);
  animation: fadeIn 0.5s ease-out;
}

.placeholder {
  width: 40px;
  margin-left: 16px;
}

.back-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
  border: 1px solid rgba(163, 205, 187, 0.3);
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(163, 205, 187, 0.1);
  transition: all 0.2s ease;
  margin-right: 16px;
}

.back-btn:active {
  transform: scale(0.92);
  background-color: #F4F9F7;
}

.back-btn :deep(.back-icon) {
  font-size: 20px;
  color: #1a202c;
  font-weight: bold;
}

.title {
  flex: 1;
  text-align: center;
  font-size: 19px;
  font-weight: 800;
  color: #1a202c;
  letter-spacing: 0.5px;
  margin: 0;
}

.content {
  padding: 16px;
}

.protocol-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  margin-bottom: 12px;
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(163, 205, 187, 0.1);
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  border: 2px solid transparent; 
}

.protocol-item:hover {
  box-shadow: 0 6px 16px rgba(146, 141, 168, 0.2);
  transform: translateY(-2px) translateX(8px);
  border: 2px solid rgba(146, 141, 168, 0.4);
}

.protocol-item:hover .arrow {
  transform: translateX(10px) rotate(90deg);
  color: #928DA8;
}

.protocol-item:hover h3 {
  color: #928DA8;
}

.protocol-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(146, 141, 168, 0.1), transparent);
  transition: left 0.5s ease;
}

.protocol-item:hover::before {
  left: 100%;
}

.protocol-info {
  flex: 1;
  transition: all 0.3s ease;
}

.protocol-info h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  margin: 0 0 4px 0;
  transition: color 0.3s ease;
}

.protocol-info p {
  font-size: 14px;
  color: #999999;
  margin: 0;
  transition: all 0.3s ease;
}

.protocol-item:hover p {
  color: #666666;
  transform: translateX(3px);
}

.arrow {
  font-size: 16px;
  color: #999999;
  transition: all 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-slide-up {
  animation: slideUp 0.3s ease-out forwards;
  opacity: 0;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px 0;
  color: #999;
  text-align: center;
}
</style>