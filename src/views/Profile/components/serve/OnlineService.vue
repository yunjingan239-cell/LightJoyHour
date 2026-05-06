<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ChatDotRound, ArrowRight, Picture, Phone } from '@element-plus/icons-vue'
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
const isTyping = ref(false)

// 滚动到底部
const scrollToBottom = () => {
    nextTick(() => {
        if (messagesContainer.value) {
            messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
        }
    })
}

// 获取当前时间
const getCurrentTime = () => {
    const now = new Date()
    return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
}

// 模拟客服回复
const getReply = (userMessage: string): string => {
    const replies: { keywords: string[], response: string }[] = [
        { keywords: ['价格', '多少钱', '贵'], response: '我们的菜品价格实惠，具体价格可以在点餐页面查看，经常有优惠活动哦！' },
        { keywords: ['会员', 'vip', '折扣'], response: '成为会员可享受专属折扣和积分奖励，在"我的"页面即可注册会员。' },
        { keywords: ['时间', '营业', '开门'], response: '我们的营业时间是每天08:00-22:00，欢迎随时光临！' },
        { keywords: ['优惠', '活动', '打折'], response: '关注我们的公众号，每周都有新的优惠活动等你来参与！' },
        { keywords: ['外卖', '配送', '送货'], response: '支持外卖配送，满30元免配送费，预计30分钟送达。' },
        { keywords: ['菜品', '推荐', '好吃'], response: '推荐我们的招牌沙拉和轻食套餐，健康美味又营养！' },
        { keywords: ['预定', '订位', '座位'], response: '可以通过APP提前预定座位，高峰期建议提前1-2小时预约。' },
        { keywords: ['投诉', '问题', '反馈'], response: '非常抱歉给您带来不便，您可以在社区反馈页面提交您的意见，我们会尽快处理。' }
    ]

    for (const { keywords, response } of replies) {
        if (keywords.some(keyword => userMessage.includes(keyword))) {
            return response
        }
    }

    return '感谢您的咨询！我们的客服团队正在处理您的问题，请稍候。如需紧急帮助，可拨打全国服务热线：400-888-6666。'
}

// 发送消息
const sendMessage = () => {
    if (!inputMessage.value.trim()) return

    const userMessage: Message = {
        id: Date.now(),
        type: 'user',
        content: inputMessage.value,
        time: getCurrentTime()
    }
    messages.value.push(userMessage)
    inputMessage.value = ''
    scrollToBottom()

    // 显示正在输入
    isTyping.value = true
    
    // 模拟客服回复
    setTimeout(() => {
        isTyping.value = false
        const serviceMessage: Message = {
            id: Date.now() + 1,
            type: 'service',
            content: getReply(userMessage.content),
            time: getCurrentTime()
        }
        messages.value.push(serviceMessage)
        scrollToBottom()
    }, 1500 + Math.random() * 1000)
}

// 快捷回复
const quickReplies = [
    '我想了解菜品价格',
    '如何成为会员？',
    '营业时间是多久？',
    '有优惠活动吗？',
    '支持外卖配送吗？',
    '有什么推荐菜品？'
]

const sendQuickReply = (content: string) => {
    inputMessage.value = content
    sendMessage()
}

onMounted(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    
    // 默认欢迎消息
    messages.value.push({
        id: 1,
        type: 'service',
        content: '商家你好，有什么可以帮您？',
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
            <div class="header-right">
                <el-icon class="header-icon"><Phone /></el-icon>
            </div>
        </div>

        <div class="chat-container">
            <!-- 消息列表 -->
            <div class="messages-list" ref="messagesContainer">
                <!-- 系统提示 -->
                <div class="system-tip">
                    <span>客服在线中，平均响应时间30秒</span>
                </div>

                <div 
                    v-for="message in messages" 
                    :key="message.id"
                    class="message-item"
                    :class="message.type"
                >
                    <div class="message-avatar" v-if="message.type === 'service'">
                        <div class="avatar-inner">
                            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=service" alt="客服" />
                        </div>
                    </div>
                    <div class="message-bubble">
                        <div class="message-content">{{ message.content }}</div>
                        <div class="message-time">{{ message.time }}</div>
                    </div>
                    <div class="message-avatar user-avatar" v-if="message.type === 'user'">
                        <div class="avatar-inner">
                            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=user" alt="用户" />
                        </div>
                    </div>
                </div>

                <!-- 正在输入状态 -->
                <div v-if="isTyping" class="typing-indicator">
                    <div class="message-avatar">
                        <div class="avatar-inner">
                            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=service" alt="客服" />
                        </div>
                    </div>
                    <div class="typing-bubble">
                        <div class="typing-dots">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 快捷回复 -->
            <div class="quick-replies">
                <div class="quick-title">快捷提问</div>
                <div class="quick-list">
                    <span 
                        v-for="reply in quickReplies" 
                        :key="reply"
                        class="quick-reply-btn"
                        @click="sendQuickReply(reply)"
                    >
                        {{ reply }}
                    </span>
                </div>
            </div>

            <!-- 输入框 -->
            <div class="input-container">
                <div class="input-actions">
                    <el-icon class="action-icon"><Smile /></el-icon>
                    <el-icon class="action-icon"><Picture /></el-icon>
                </div>
                <el-input
                    v-model="inputMessage"
                    placeholder="请输入您的问题..."
                    class="message-input"
                    @keyup.enter="sendMessage"
                />
                <el-button type="primary" class="send-btn" :disabled="!inputMessage.trim()" @click="sendMessage">
                    <el-icon><ArrowRight /></el-icon>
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

.header-right {
    width: 40px;
    display: flex;
    justify-content: flex-end;
}

.header-icon {
    font-size: 20px;
    color: #928DA8;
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
    background: #ffffff;
    margin: 12px;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.messages-list {
    flex: 1;
    padding: 20px;
    overflow-y: auto;
    min-height: 400px;
    max-height: 50vh;
}

/* 系统提示 */
.system-tip {
    text-align: center;
    margin-bottom: 16px;
}

.system-tip span {
    font-size: 12px;
    color: #999;
    padding: 4px 12px;
    background: #f5f5f5;
    border-radius: 12px;
}

.message-item {
    display: flex;
    margin-bottom: 16px;
    animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(10px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.message-item.service {
    justify-content: flex-start;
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

.message-bubble {
    max-width: 70%;
    padding: 12px 16px;
    border-radius: 16px;
    margin: 0 12px;
}

.service .message-bubble {
    background: #F4F9F7;
    border-top-left-radius: 4px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.user .message-bubble {
    background: linear-gradient(135deg, #409EFF, #67C23A);
    color: #ffffff;
    border-top-right-radius: 4px;
    box-shadow: 0 1px 3px rgba(64, 158, 255, 0.3);
}

.message-content {
    font-size: 15px;
    line-height: 1.6;
    word-break: break-word;
}

.message-time {
    font-size: 11px;
    margin-top: 6px;
    opacity: 0.7;
}

.user .message-time {
    text-align: right;
}

/* 正在输入指示器 */
.typing-indicator {
    display: flex;
    align-items: flex-end;
    margin-bottom: 16px;
}

.typing-bubble {
    background: #F4F9F7;
    border-radius: 16px;
    border-top-left-radius: 4px;
    padding: 12px 16px;
    margin-left: 12px;
}

.typing-dots {
    display: flex;
    gap: 4px;
}

.typing-dots span {
    width: 6px;
    height: 6px;
    background: #999;
    border-radius: 50%;
    animation: typingDot 1.4s infinite ease-in-out;
}

.typing-dots span:nth-child(1) { animation-delay: 0s; }
.typing-dots span:nth-child(2) { animation-delay: 0.2s; }
.typing-dots span:nth-child(3) { animation-delay: 0.4s; }

@keyframes typingDot {
    0%, 80%, 100% { transform: scale(0.8); opacity: 0.5; }
    40% { transform: scale(1); opacity: 1; }
}

/* 快捷回复 */
.quick-replies {
    padding: 16px;
    border-top: 1px solid #f0f0f0;
    background: #fafafa;
}

.quick-title {
    font-size: 13px;
    color: #999;
    margin-bottom: 10px;
}

.quick-list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.quick-reply-btn {
    padding: 8px 16px;
    background: #ffffff;
    border: 1px solid #e0e0e0;
    border-radius: 20px;
    font-size: 13px;
    color: #666;
    cursor: pointer;
    transition: all 0.2s ease;
}

.quick-reply-btn:hover {
    background: #EDFDF3;
    border-color: #67C23A;
    color: #67C23A;
}

/* 输入框 */
.input-container {
    display: flex;
    align-items: center;
    padding: 12px 16px;
    background: #ffffff;
    border-top: 1px solid #f0f0f0;
    gap: 10px;
}

.input-actions {
    display: flex;
    gap: 8px;
}

.action-icon {
    font-size: 20px;
    color: #999;
    cursor: pointer;
    padding: 8px;
    border-radius: 50%;
    transition: all 0.2s ease;
}

.action-icon:hover {
    background: #f0f0f0;
    color: #666;
}

.message-input {
    flex: 1;
}

.message-input :deep(.el-input__wrapper) {
    border-radius: 24px;
    padding: 10px 16px;
    border: 1px solid #e0e0e0;
}

.message-input :deep(.el-input__wrapper:hover) {
    border-color: #A3CDBB;
}

.message-input :deep(.el-input__wrapper.is-focus) {
    border-color: #A3CDBB;
    box-shadow: 0 0 0 2px rgba(163, 205, 187, 0.2);
}

.send-btn {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #A3CDBB, #8DA68D) !important;
    border: none !important;
}

.send-btn:hover:not(:disabled) {
    transform: scale(1.05);
    box-shadow: 0 2px 8px rgba(163, 205, 187, 0.4);
}

.send-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}
</style>
