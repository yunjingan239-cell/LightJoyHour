﻿﻿﻿﻿﻿<template>
  <div class="about-page">
    <div class="header">
    <div class="back-btn" @click="goBack">
      <BackIcon />
    </div>
    <h1 class="title">关于我们</h1>
    <div class="placeholder"></div>
  </div>
    <div class="content">
      <Loading v-if="loading" :fullscreen="false" mode="overlay" />
      <div v-else-if="brandInfo" class="content-wrapper">
        <div class="logo-section animate-fade-in" style="animation-delay: 0.1s;">
          <div class="logo">
            <img src="/logo.png" :alt="brandInfo.brandName" class="logo-image animate-bounce-in">
          </div>
          <h2 class="brand-name animate-slide-up" style="animation-delay: 0.2s;">{{ brandInfo.brandName }}</h2>
          <p class="version animate-slide-up" style="animation-delay: 0.3s;">当前版本 {{ brandInfo.version }}</p>
        </div>
        <div class="description animate-fade-in" style="animation-delay: 0.4s;">
          <p 
            v-for="(line, index) in brandInfo.description" 
            :key="index" 
            class="animate-slide-up" 
            :style="{ animationDelay: `${0.45 + index * 0.05}s` }"
          >{{ line }}</p>
        </div>
        <div class="contact-section animate-fade-in" style="animation-delay: 0.6s;">
          <div 
            v-for="(contact, index) in brandInfo.contactList" 
            :key="index" 
            class="contact-item animate-slide-up" 
            :style="{ animationDelay: `${0.65 + index * 0.05}s` }"
          >
            <span class="contact-label">{{ contact.label }}</span>
            <span class="contact-value">{{ contact.value }}</span>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">
        <p>暂无品牌信息</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import BackIcon from '@/components/BackIcon.vue'
import Loading from '@/components/Loading.vue'
import { getAboutInfo } from '@/api/move/profile'

const router = useRouter()
interface BrandInfo {
  brandName: string
  version: string
  description: string[]
  contactList: {
    label: string
    value: string
  }[]
}
const brandInfo = ref<BrandInfo | null>(null)
const loading = ref(true)

const goBack = () => {
  router.back()
}

onMounted(async () => {
  try {
    const res: any = await getAboutInfo()
    if (res && res.code === 200 && res.data) {
      brandInfo.value = res.data.brandInfo
    }
  } catch (error) {
    console.error('获取品牌信息失败:', error)
  } finally {
    loading.value = false
  }
  window.scrollTo({ top: 0, behavior: 'smooth' })
})
</script>

<style scoped>
.about-page {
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
  padding: 40px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.logo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 40px;
}

.logo {
  margin-bottom: 20px;
}

.logo-image {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  transition: all 0.5s ease;
  box-shadow: 0 4px 12px rgba(146, 141, 168, 0.15);
}

.logo-image:hover {
  transform: scale(1.1) rotate(5deg);
  box-shadow: 0 8px 16px rgba(146, 141, 168, 0.25);
}

.brand-name {
  font-size: 24px;
  font-weight: 600;
  color: #333333;
  margin: 0 0 8px 0;
  transition: all 0.3s ease;
}

.brand-name:hover {
  color: #928DA8;
  transform: scale(1.05);
}

.version {
  font-size: 14px;
  color: #928DA8;
  margin: 0;
  transition: all 0.3s ease;
}

.version:hover {
  transform: scale(1.1);
  font-weight: 600;
}

.description {
  text-align: center;
  margin-bottom: 40px;
  padding: 0 20px;
}

.description p {
  font-size: 16px;
  color: #333333;
  margin: 8px 0;
  line-height: 1.5;
  transition: all 0.3s ease;
}

.description p:hover {
  color: #928DA8;
  transform: scale(1.05);
}

.contact-section {
  width: 100%;
  max-width: 400px;
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(163, 205, 187, 0.15);
  transition: all 0.3s ease;
}

.contact-section:hover {
  box-shadow: 0 4px 16px rgba(163, 205, 187, 0.25);
  transform: translateY(-2px);
}

.contact-item {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
  transition: all 0.3s ease;
  cursor: pointer;
}

.contact-item:hover {
  padding-left: 12px;
  background-color: rgba(146, 141, 168, 0.05);
}

.contact-item:hover .contact-label,
.contact-item:hover .contact-value {
  color: #928DA8;
  transform: translateX(5px);
}

.contact-item:last-child {
  border-bottom: none;
}

.contact-label {
  font-size: 14px;
  color: #999999;
  transition: all 0.3s ease;
}

.contact-value {
  font-size: 14px;
  color: #333333;
  font-weight: 500;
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

@keyframes bounceIn {
  0% { opacity: 0; transform: scale(0.3); }
  50% { opacity: 1; transform: scale(1.05); }
  70% { transform: scale(0.9); }
  100% { opacity: 1; transform: scale(1); }
}

.animate-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
  opacity: 0;
}

.animate-slide-up {
  animation: slideUp 0.25s ease-out forwards;
  opacity: 0;
}

.animate-bounce-in {
  animation: bounceIn 0.4s ease-out forwards;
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

.content-wrapper {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}
</style>