﻿﻿﻿﻿﻿﻿﻿﻿<template>
  <div class="help-page">
    <div class="header">
    <div class="back-btn" @click="goBack">
      <BackIcon />
    </div>
    <h1 class="title">帮助与反馈</h1>
    <div class="placeholder"></div>
  </div>
    <div class="content">
      <Loading v-if="loading" :fullscreen="false" mode="overlay" />
      <div v-else class="content-wrapper">
        <div class="help-section animate-fade-in" style="animation-delay: 0.05s;">
          <h2 class="section-title">常见问题</h2>
          <div 
            v-for="(faq, index) in faqList" 
            :key="faq.id" 
            class="help-item animate-slide-up" 
            :style="{ animationDelay: `${0.1 + index * 0.05}s` }" 
            @click="goToAi(faq.question)"
          >
            <div class="help-question">{{ faq.question }}</div>
            <el-icon class="help-arrow"><ArrowRight /></el-icon>
          </div>
          <div v-if="faqList.length === 0" class="empty-faq">
            <p>暂无常见问题</p>
          </div>
        </div>
        <div class="help-section animate-fade-in" style="animation-delay: 0.3s;">
          <h2 class="section-title">联系我们</h2>
          <div 
            v-for="(contact, index) in contactInfo" 
            :key="index" 
            class="contact-item animate-slide-up" 
            :style="{ animationDelay: `${0.35 + index * 0.05}s` }"
          >
            <el-icon class="contact-icon">
              <component :is="contact.type === 'phone' ? Phone : Message" />
            </el-icon>
            <div class="contact-info">
              <div class="contact-label">{{ contact.label }}</div>
              <div class="contact-value">{{ contact.value }}</div>
            </div>
          </div>
          <div v-if="contactInfo.length === 0" class="empty-contact">
            <p>暂无联系信息</p>
          </div>
        </div>
        <div class="feedback-section animate-fade-in" style="animation-delay: 0.5s;">
          <h2 class="section-title">意见反馈</h2>
          <textarea 
            v-model="feedbackContent" 
            placeholder="请输入您的意见或建议..." 
            class="feedback-input animate-slide-up" 
            style="animation-delay: 0.55s;"
          ></textarea>
          <button 
            @click="handleSubmitFeedback" 
            class="feedback-btn animate-slide-up" 
            style="animation-delay: 0.6s;"
            :disabled="submitting"
          >
            {{ submitting ? '提交中...' : '提交反馈' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Phone, Message, ArrowRight } from '@element-plus/icons-vue'
import BackIcon from '@/components/BackIcon.vue'
import Loading from '@/components/Loading.vue'
import { getHelpInfo, submitFeedback } from '@/api/move/profile'

const router = useRouter()
const faqList = ref<FaqItem[]>([])
const contactInfo = ref<ContactItem[]>([])
const feedbackContent = ref('')
const loading = ref(true)
const submitting = ref(false)

const goBack = () => {
  router.back()
}

const goToAi = (question: string) => {
  router.push(`/ai?question=${encodeURIComponent(question)}`)
}

interface FaqItem {
  id: number
  question: string
}

interface ContactItem {
  type: 'phone' | 'message'
  label: string
  value: string
}

const handleSubmitFeedback = async () => {
  if (!feedbackContent.value) {
    ElMessage.warning('请输入反馈内容')
    return
  }
  
  submitting.value = true
  try {
    const res: any = await submitFeedback({ content: feedbackContent.value })
    if (res && res.code === 200) {
      ElMessage.success(res.msg || '提交成功')
      feedbackContent.value = ''
    }
  } catch (error) {
    console.error('提交反馈失败:', error)
    ElMessage.error('提交失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  try {
    const res: any = await getHelpInfo()
    if (res && res.code === 200 && res.data) {
      faqList.value = res.data.faqList
      contactInfo.value = res.data.contactInfo
    }
  } catch (error) {
    console.error('获取帮助信息失败:', error)
  } finally {
    loading.value = false
  }
  window.scrollTo({ top: 0, behavior: 'smooth' })
})
</script>

<style scoped>
.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  height: 64px;
  padding: 0 16px;
  background-color: #ffffff;
  z-index: 100;
  border-bottom: 1px solid rgba(163, 205, 187, 0.15);
  animation: fadeIn 0.5s ease-out;
}

.help-page {
  min-height: 100vh;
  background-color: #F4F9F7;
  padding-bottom: 80px;
  padding-top: 64px;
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
  padding: 20px;
}

.help-section {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
  box-shadow: 0 2px 12px rgba(163, 205, 187, 0.1);
  transition: all 0.3s ease;
}

.help-section:hover {
  box-shadow: 0 4px 16px rgba(163, 205, 187, 0.25);
  transform: translateY(-2px);
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  margin: 0 0 16px 0;
}

.help-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: all 0.3s ease;
}

.help-item:hover {
  padding-left: 8px;
  background-color: rgba(146, 141, 168, 0.05);
}

.help-item:hover .help-arrow {
  transform: translateX(5px);
  color: #928DA8;
}

.help-item:last-child {
  border-bottom: none;
}

.help-question {
  font-size: 14px;
  color: #333333;
  transition: color 0.3s ease;
}

.help-item:hover .help-question {
  color: #928DA8;
}

.help-arrow {
  font-size: 16px;
  color: #999999;
  transition: all 0.3s ease;
}

.contact-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
  transition: all 0.3s ease;
}

.contact-item:hover {
  padding-left: 8px;
  background-color: rgba(146, 141, 168, 0.05);
}

.contact-item:hover .contact-icon {
  color: #928DA8;
  transform: scale(1.1);
}

.contact-item:last-child {
  border-bottom: none;
}

.contact-icon {
  font-size: 20px;
  margin-right: 12px;
  width: 32px;
  text-align: center;
  transition: all 0.3s ease;
}

.contact-info {
  flex: 1;
}

.contact-label {
  font-size: 14px;
  color: #999999;
  margin-bottom: 4px;
}

.contact-value {
  font-size: 14px;
  color: #333333;
  font-weight: 500;
  transition: color 0.3s ease;
}

.contact-item:hover .contact-value {
  color: #928DA8;
}

.feedback-section {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(163, 205, 187, 0.1);
  transition: all 0.3s ease;
}

.feedback-section:hover {
  box-shadow: 0 4px 16px rgba(163, 205, 187, 0.25);
  transform: translateY(-2px);
}

.feedback-input {
  width: 100%;
  min-height: 120px;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  color: #333333;
  resize: vertical;
  box-sizing: border-box;
  margin-bottom: 16px;
  transition: all 0.3s ease;
}

.feedback-input:focus {
  outline: none;
  border-color: #928DA8;
  box-shadow: 0 0 0 3px rgba(146, 141, 168, 0.1);
  transform: scale(1.01);
}

.feedback-input::placeholder {
  color: #999999;
}

.feedback-btn {
  width: 100%;
  padding: 12px;
  background-color: #B88B8D;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.feedback-btn:hover {
  background-color: #A67B7D;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(184, 139, 141, 0.3);
}

.feedback-btn:active {
  transform: translateY(0);
}

.feedback-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s ease;
}

.feedback-btn:hover::before {
  left: 100%;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
  opacity: 0;
}

.animate-slide-up {
  animation: slideUp 0.25s ease-out forwards;
  opacity: 0;
}

.empty-faq,
.empty-contact {
  text-align: center;
  padding: 20px 0;
  color: #999;
  font-size: 14px;
}

.content-wrapper {
  width: 100%;
}

.feedback-btn:disabled {
  background-color: #ccc;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.feedback-btn:disabled:hover {
  background-color: #ccc;
  transform: none;
  box-shadow: none;
}
</style>