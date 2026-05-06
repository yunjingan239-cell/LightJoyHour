<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRight } from '@element-plus/icons-vue'
import BackIcon from '@/components/BackIcon.vue'

interface Message {
  id: number
  type: 'user' | 'service'
  content: string
  time: string
}

const router = useRouter()
const messages = ref<Message[]>([])
const inputMessage = ref('')
const messagesContainer = ref<HTMLElement | null>(null)

// 获取当前时间
const getCurrentTime = () => {
  const now = new Date()
  return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
}

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

// 客服智能回复
const getServiceReply = (userMsg: string): string => {
  const lowerMsg = userMsg.toLowerCase()
  
  if (lowerMsg.includes('价格') || lowerMsg.includes('多少钱')) {
    return '我们的菜品价格实惠，具体价格可以在点餐页面查看，经常有优惠活动哦！'
  }
  if (lowerMsg.includes('会员') || lowerMsg.includes('vip')) {
    return '成为会员可享受专属折扣和积分奖励，在"我的"页面即可注册会员。'
  }
  if (lowerMsg.includes('时间') || lowerMsg.includes('营业')) {
    return '我们的营业时间是每天08:00-22:00，欢迎随时光临！'
  }
  if (lowerMsg.includes('优惠') || lowerMsg.includes('活动')) {
    return '关注我们的公众号，每周都有新的优惠活动等你来参与！'
  }
  if (lowerMsg.includes('外卖') || lowerMsg.includes('配送')) {
    return '支持外卖配送，满30元免配送费，预计30分钟送达。'
  }
  if (lowerMsg.includes('菜品') || lowerMsg.includes('推荐')) {
    return '推荐我们的招牌沙拉和轻食套餐，健康美味又营养！'
  }
  if (lowerMsg.includes('预订') || lowerMsg.includes('订位')) {
    return '可以通过APP提前预订座位，高峰期建议提前1-2小时预约。'
  }
  if (lowerMsg.includes('你好') || lowerMsg.includes('hi')) {
    return '您好！有什么可以帮助您的？'
  }
  return '感谢您的咨询！如果您有其他问题，请随时告诉我，或者拨打我们的客服热线400-888-6666。'
}

// 发送消息
const sendMessage = () => {
  if (!inputMessage.value.trim()) return
  
  // 添加用户消息
  const userMsg: Message = {
    id: Date.now(),
    type: 'user',
    content: inputMessage.value,
    time: getCurrentTime()
  }
  messages.value.push(userMsg)
  
  const question = inputMessage.value
  inputMessage.value = ''
  scrollToBottom()
  
  // 模拟客服回复
  setTimeout(() => {
    const serviceMsg: Message = {
      id: Date.now() + 1,
      type: 'service',
      content: getServiceReply(question),
      time: getCurrentTime()
    }
    messages.value.push(serviceMsg)
    scrollToBottom()
  }, 800)
}

onMounted(() => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
  
  // 添加欢迎消息
  messages.value.push({
    id: 1,
    type: 'service',
    content: '您好！欢迎联系在线客服，有什么可以帮助您的？',
    time: getCurrentTime()
  })
})
</script>

<template>
  <div class="sub-page">
    <div class="header">
      <div class="back-btn" @click="router.back()">
        <BackIcon />
      </div>
      <h1 class="title">在线客服</h1>
      <div class="placeholder"></div>
    </div>
    
    <div class="chat-container">
      <!-- 消息列表 -->
      <div class="messages-list" ref="messagesContainer">
        <div 
          v-for="message in messages" 
          :key="message.id"
          class="message-item"
          :class="message.type"
        >
          <div class="message-avatar" v-if="message.type === 'service'">
            <div class="avatar-inner">
              <img src="/src/styles/logo1.png" alt="客服" />
            </div>
          </div>
          <div class="message-bubble">
            <div class="message-content">{{ message.content }}</div>
            <div class="message-time">{{ message.time }}</div>
          </div>
          <div class="message-avatar user-avatar" v-if="message.type === 'user'">
            <div class="avatar-inner user-avatar-inner">
              <span class="avatar-text">用户</span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 输入区域 -->
      <div class="input-area">
        <el-input
          v-model="inputMessage"
          placeholder="请输入您的问题..."
          class="message-input"
          @keyup.enter="sendMessage"
        />
        <el-button 
          type="primary" 
          class="send-button"
          :disabled="!inputMessage.trim()"
          @click="sendMessage"
        >
          <el-icon><ArrowRight /></el-icon>
          <span>发送</span>
        </el-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sub-page {
  min-height: 100vh;
  background: #F4F9F7;
  display: flex;
  flex-direction: column;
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
  box-shadow: 0 2px 8px rgba(163, 205, 187, 0.1);
  cursor: pointer;
  transition: all 0.2s ease;
  margin-right: 16px;
}

.back-btn:active {
  transform: scale(0.92);
  background-color: #F4F9F7;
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

.chat-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 16px;
  max-width: 600px;
  margin: 0 auto;
  width: 100%;
}

.messages-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.message-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.message-item.user {
  justify-content: flex-end;
}

.message-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  flex-shrink: 0;
}

.avatar-inner {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid #f0f0f0;
}

.avatar-inner img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-avatar .avatar-inner {
  border-color: #EDFDF3;
}

.user-avatar-inner {
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-text {
  font-size: 12px;
  color: #999999;
  font-weight: 500;
}

.message-bubble {
  max-width: 85%;
  padding: 12px 16px;
  border-radius: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.message-item.service .message-bubble {
  background: #ffffff;
  border-top-left-radius: 4px;
}

.message-item.user .message-bubble {
  background: linear-gradient(135deg, #A3CDBB, #8DA68D);
  color: white;
  border-top-right-radius: 4px;
}

.message-content {
  font-size: 15px;
  line-height: 1.6;
  word-break: break-word;
}

.message-time {
  font-size: 11px;
  opacity: 0.7;
  margin-top: 6px;
}

.message-item.user .message-time {
  text-align: right;
  opacity: 0.9;
}

.input-area {
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  margin-top: auto;
  margin-bottom: 80px;
}

.message-input {
  flex: 1;
}

.message-input :deep(.el-input__wrapper) {
  border-radius: 12px;
  border-color: #e0e0e0;
  font-size: 14px;
  width: 100%;
}

.message-input :deep(.el-input__wrapper:focus) {
  border-color: #A3CDBB;
  box-shadow: 0 0 0 2px rgba(163, 205, 187, 0.2);
}

.send-button {
  height: auto;
  border-radius: 12px;
  padding: 0 20px;
  background: linear-gradient(135deg, #A3CDBB, #8DA68D);
  border: none;
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
}

.send-button:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}

.send-button:active {
  transform: translateY(0);
}

.send-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
