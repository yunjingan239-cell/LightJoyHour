<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ChatLineSquare, Delete, Check } from '@element-plus/icons-vue'
import BackIcon from '@/components/BackIcon.vue'

interface Feedback {
    id: number
    title: string
    content: string
    status: 'pending' | 'replied' | 'resolved'
    time: string
    reply?: string
}

const router = useRouter()

// 模拟反馈列表数据
const feedbackList = ref<Feedback[]>([
    {
        id: 1,
        title: '关于菜品份量的建议',
        content: '希望增加小份菜品的选项，方便一个人用餐时选择。',
        status: 'replied',
        time: '2024-01-15 14:30',
        reply: '感谢您的建议！我们已经推出小份菜品选项，欢迎到店体验。'
    },
    {
        id: 2,
        title: '送餐速度反馈',
        content: '中午高峰期送餐有点慢，建议增加配送人员。',
        status: 'pending',
        time: '2024-01-18 12:00'
    }
])

// 新建反馈弹窗
const showNewFeedbackDialog = ref(false)
const newFeedbackTitle = ref('')
const newFeedbackContent = ref('')

// 提示话语
const contentPlaceholder = `请描述您的问题或建议，例如：
• 菜品口味、服务质量、配送体验等
• 您的具体需求或改进建议
• 遇到的问题及期望的解决方案`

// 提交反馈
const submitFeedback = () => {
    if (!newFeedbackTitle.value.trim()) {
        alert('请输入问题标题')
        return
    }
    if (!newFeedbackContent.value.trim()) {
        alert('请描述您的问题')
        return
    }

    const newFeedback: Feedback = {
        id: Date.now(),
        title: newFeedbackTitle.value,
        content: newFeedbackContent.value,
        status: 'pending',
        time: new Date().toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        }).replace(/\//g, '-')
    }

    feedbackList.value.unshift(newFeedback)
    
    // 清空并关闭
    newFeedbackTitle.value = ''
    newFeedbackContent.value = ''
    showNewFeedbackDialog.value = false

    alert('反馈提交成功，我们会尽快处理！')
}

// 删除反馈
const deleteFeedback = (id: number) => {
    if (confirm('确定要删除这条反馈吗？')) {
        feedbackList.value = feedbackList.value.filter(item => item.id !== id)
    }
}

// 获取状态标签
const getStatusLabel = (status: string) => {
    switch (status) {
        case 'pending': return '待回复'
        case 'replied': return '已回复'
        case 'resolved': return '已解决'
        default: return status
    }
}

// 获取状态颜色
const getStatusColor = (status: string) => {
    switch (status) {
        case 'pending': return '#E6A23C'
        case 'replied': return '#409EFF'
        case 'resolved': return '#67C23A'
        default: return '#909399'
    }
}

onMounted(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
})
</script>

<template>
    <div class="sub-page">
        <div class="header">
            <div class="back-btn" @click="router.back()">
                <BackIcon />
            </div>
            <h1 class="title">社区反馈</h1>
            <div class="placeholder"></div>
        </div>

        <div class="content">
            <!-- 提示信息 -->
            <div class="tips-section">
                <el-icon class="tips-icon"><ChatLineSquare /></el-icon>
                <span>您的反馈是我们改进的动力</span>
            </div>

            <!-- 反馈列表 -->
            <div class="feedback-list">
                <div 
                    v-for="item in feedbackList" 
                    :key="item.id"
                    class="feedback-item"
                >
                    <div class="feedback-header">
                        <span class="feedback-title">{{ item.title }}</span>
                        <span 
                            class="feedback-status"
                            :style="{ color: getStatusColor(item.status), background: getStatusColor(item.status) + '20' }"
                        >
                            {{ getStatusLabel(item.status) }}
                        </span>
                    </div>
                    <div class="feedback-content">{{ item.content }}</div>
                    <div class="feedback-footer">
                        <span class="feedback-time">{{ item.time }}</span>
                        <div class="feedback-actions">
                            <el-button 
                                v-if="item.reply" 
                                type="primary" 
                                link 
                                class="reply-btn"
                            >
                                <el-icon><Check /></el-icon>
                                查看回复
                            </el-button>
                            <el-button 
                                type="danger" 
                                link 
                                @click="deleteFeedback(item.id)"
                            >
                                <el-icon><Delete /></el-icon>
                            </el-button>
                        </div>
                    </div>
                    
                    <!-- 商家回复 -->
                    <div v-if="item.reply" class="reply-section">
                        <div class="reply-header">
                            <span>商家回复</span>
                        </div>
                        <div class="reply-content">{{ item.reply }}</div>
                    </div>
                </div>

                <!-- 空状态 -->
                <div v-if="feedbackList.length === 0" class="empty-state">
                    <el-icon class="empty-icon"><ChatLineSquare /></el-icon>
                    <p>暂无反馈记录</p>
                    <p class="empty-hint">点击下方按钮提交您的第一条反馈</p>
                </div>
            </div>
        </div>

        <!-- 新建反馈按钮 -->
        <div class="bottom-action">
            <el-button type="primary" class="submit-btn" @click="showNewFeedbackDialog = true">
                <el-icon><ChatLineSquare /></el-icon>
                提交反馈
            </el-button>
        </div>

        <!-- 新建反馈弹窗 -->
        <el-dialog 
            v-model="showNewFeedbackDialog" 
            title="提交反馈" 
            width="90%" 
            top="10vh"
            :close-on-click-modal="false"
        >
            <div class="dialog-form">
                <div class="form-item">
                    <label>问题标题</label>
                    <el-input 
                        v-model="newFeedbackTitle" 
                        placeholder="请输入问题标题（必填）"
                        maxlength="30"
                        show-word-limit
                    />
                </div>
                <div class="form-item">
                    <label>问题描述</label>
                    <el-input
                        v-model="newFeedbackContent"
                        type="textarea"
                        :rows="6"
                        :placeholder="contentPlaceholder"
                        maxlength="500"
                        show-word-limit
                    />
                </div>
            </div>
            <template #footer>
                <div class="dialog-footer">
                    <el-button @click="showNewFeedbackDialog = false">取消</el-button>
                    <el-button type="primary" @click="submitFeedback">提交</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>

<style scoped>
.sub-page {
    min-height: 100vh;
    background: #F4F9F7;
    padding-bottom: 80px;
    max-width: 600px;
    margin: 0 auto;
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

.content {
    padding: 12px;
}

.tips-section {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px;
    background: #ffffff;
    border-radius: 12px;
    margin-bottom: 12px;
    font-size: 14px;
    color: #666;
}

.tips-icon {
    font-size: 20px;
    color: #409EFF;
}

.feedback-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.feedback-item {
    background: #ffffff;
    border-radius: 12px;
    padding: 16px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.feedback-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
}

.feedback-title {
    font-size: 16px;
    font-weight: 600;
    color: #1a202c;
    flex: 1;
}

.feedback-status {
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 500;
}

.feedback-content {
    font-size: 14px;
    color: #666;
    line-height: 1.6;
    margin-bottom: 12px;
}

.feedback-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.feedback-time {
    font-size: 12px;
    color: #999;
}

.feedback-actions {
    display: flex;
    gap: 8px;
    align-items: center;
}

.reply-btn {
    font-size: 13px;
}

.reply-section {
    margin-top: 12px;
    padding: 12px;
    background: #F4F9F7;
    border-radius: 8px;
    border-left: 3px solid #67C23A;
}

.reply-header {
    font-size: 13px;
    font-weight: 600;
    color: #67C23A;
    margin-bottom: 8px;
}

.reply-content {
    font-size: 14px;
    color: #666;
    line-height: 1.6;
}

.empty-state {
    text-align: center;
    padding: 60px 20px;
    background: #ffffff;
    border-radius: 12px;
}

.empty-icon {
    font-size: 48px;
    color: #d0d0d0;
    margin-bottom: 16px;
}

.empty-state p {
    margin: 0;
    color: #999;
    font-size: 15px;
}

.empty-hint {
    margin-top: 8px !important;
    font-size: 13px !important;
    color: #bbb !important;
}

.bottom-action {
    position: fixed;
    bottom: 60px;
    left: 0;
    right: 0;
    padding: 16px;
    background: #ffffff;
    box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
}

.submit-btn {
    width: 100%;
    height: 48px;
    border-radius: 24px;
    font-size: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
}

.dialog-form {
    padding: 10px 0;
}

.form-item {
    margin-bottom: 20px;
}

.form-item label {
    display: block;
    font-size: 14px;
    font-weight: 600;
    color: #333;
    margin-bottom: 10px;
}

.dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
}
</style>
