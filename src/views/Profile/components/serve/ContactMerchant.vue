<script setup lang="ts">
import { useRouter } from 'vue-router'
import { Message, HelpFilled, Phone, Service, ArrowRight } from '@element-plus/icons-vue'
import { ref, onMounted } from 'vue'
import BackIcon from '@/components/BackIcon.vue'

const router = useRouter()

onMounted(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
})

// 商家电话
const merchantPhone = '19150555974'

// 弹窗显示状态
const showPhoneDialog = ref(false)

// 显示电话弹窗
const showPhonePopup = () => {
    showPhoneDialog.value = true
}

// 复制电话号码
const copyPhone = () => {
    navigator.clipboard.writeText(merchantPhone)
}

// 跳转到在线客服
const goToOnlineService = () => {
    router.push('/online-service')
}

// 跳转到社区反馈
const goToCommunityFeedback = () => {
    router.push('/community-feedback')
}
</script>

<template>
    <div class="sub-page">
        <div class="header">
            <div class="back-btn" @click="router.back()">
                <BackIcon />
            </div>
            <h1 class="title">联系商家</h1>
            <div class="placeholder"></div>
        </div>

        <div class="content">
            <!-- 智能客服 -->
            <div class="service-section">
                <div class="service-logo">
                    <img src="/src/styles/logo1.png"
                        alt="悦享轻食光" class="logo-image" />
                </div>
                <h2 class="service-title">智能客服</h2>
                <p class="service-desc">全天候在线陪伴，解答您的每一次美食疑问</p>
            </div>

            <!-- 服务选项 -->
            <div class="service-options">
                <div class="option-item" @click="goToOnlineService">
                    <div class="option-icon-container">
                        <div class="option-icon-bg">
                            <el-icon class="option-icon">
                                <Message />
                            </el-icon>
                        </div>
                    </div>
                    <div class="option-content">
                        <div class="option-title">在线客服</div>
                        <div class="option-desc">实时对话解决问题</div>
                    </div>
                    <el-icon class="option-arrow">
                        <ArrowRight />
                    </el-icon>
                </div>

                <div class="option-item" @click="goToCommunityFeedback">
                    <div class="option-icon-container">
                        <div class="option-icon-bg">
                            <el-icon class="option-icon">
                                <HelpFilled />
                            </el-icon>
                        </div>
                    </div>
                    <div class="option-content">
                        <div class="option-title">社区反馈</div>
                        <div class="option-desc">参与社区互动与建议</div>
                    </div>
                    <el-icon class="option-arrow">
                        <ArrowRight />
                    </el-icon>
                </div>

                <!-- 商家订餐电话 -->
                <div class="option-item" @click="showPhonePopup">
                    <div class="option-icon-container">
                        <div class="option-icon-bg">
                            <el-icon class="option-icon">
                                <Phone />
                            </el-icon>
                        </div>
                    </div>
                    <div class="option-content">
                        <div class="option-title">商家订餐电话</div>
                        <div class="option-desc">点击查看商家电话</div>
                    </div>
                    <el-icon class="option-arrow">
                        <ArrowRight />
                    </el-icon>
                </div>
            </div>

            <!-- 全国服务热线 -->
            <div class="hotline-section">
                <div class="hotline-label">全国服务热线</div>
                <div class="hotline-number">400-888-6666</div>
                <el-button type="primary" class="call-btn">
                    <el-icon>
                        <Phone />
                    </el-icon>
                    立即拨打
                </el-button>
                <div class="service-time">服务时间：08:00 - 22:00</div>
            </div>
        </div>

        <!-- 电话弹窗 -->
        <el-dialog v-model="showPhoneDialog" title="商家订餐电话" width="80%" top="20vh" :close-on-click-modal="true">
            <div class="phone-dialog-content">
                <el-icon :size="48" color="#409EFF" class="dialog-icon">
                    <Phone />
                </el-icon>
                <div class="phone-number">{{ merchantPhone }}</div>
                <div class="phone-actions">
                    <el-button type="primary" @click="copyPhone">复制号码</el-button>
                    <el-button @click="showPhoneDialog = false">取消</el-button>
                </div>
            </div>
        </el-dialog>
    </div>
</template>

<style scoped>
.sub-page {
    min-height: 100vh;
    background: #F4F9F7;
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
}

.content {
    padding: 20px 15px;
}

/* 智能客服 */
.service-section {
    text-align: center;
    margin-bottom: 30px;
    padding: 40px 20px;
    background: linear-gradient(135deg, #fff, rgba(146, 141, 168, 0.05));
    border-radius: 16px;
    box-shadow: 0 4px 12px rgba(146, 141, 168, 0.08);
    border: 1px solid rgba(146, 141, 168, 0.1);
}

.service-logo {
    margin-bottom: 20px;
}

.logo-image {
    width: 180px;
    height: auto;
    border-radius: 8px;
}

.service-icon {
    margin-bottom: 20px;
    padding: 20px;
    background: rgba(146, 141, 168, 0.1);
    border-radius: 50%;
    display: inline-block;
}

.service-title {
    font-size: 20px;
    font-weight: bold;
    margin-bottom: 12px;
    color: #333;
}

.service-desc {
    font-size: 14px;
    color: #666;
    line-height: 1.5;
}

/* 服务选项 */
.service-options {
    background: white;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
    margin-bottom: 20px;
}

.option-item {
    display: flex;
    align-items: center;
    padding: 20px 15px;
    border-bottom: 1px solid #f0f2f5;
    cursor: pointer;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
}

.option-item:last-child {
    border-bottom: none;
}

.option-item:hover {
    background-color: rgba(146, 141, 168, 0.03);
    transform: translateY(-2px);
    box-shadow: 0 2px 8px rgba(146, 141, 168, 0.1);
}

.option-icon-container {
    margin-right: 15px;
}

.option-icon-bg {
    width: 50px;
    height: 50px;
    border-radius: 12px;
    background: linear-gradient(135deg, rgba(146, 141, 168, 0.1), rgba(146, 141, 168, 0.05));
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(146, 141, 168, 0.2);
}

.option-icon {
    font-size: 24px;
    color: #928DA8;
}

.option-content {
    flex: 1;
}

.option-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin-bottom: 5px;
}

.option-desc {
    font-size: 13px;
    color: #999;
}

.option-arrow {
    font-size: 16px;
    color: #928DA8;
}

/* 全国服务热线 */
.hotline-section {
    background: linear-gradient(135deg, #fff, rgba(184, 139, 141, 0.05));
    border-radius: 16px;
    padding: 25px;
    text-align: center;
    box-shadow: 0 4px 12px rgba(184, 139, 141, 0.1);
    border: 1px solid rgba(184, 139, 141, 0.1);
}

.hotline-label {
    font-size: 14px;
    color: #B88B8D;
    margin-bottom: 15px;
    font-weight: 500;
}

.hotline-number {
    font-size: 28px;
    font-weight: bold;
    color: #B88B8D;
    margin-bottom: 25px;
    text-shadow: 0 1px 2px rgba(184, 139, 141, 0.2);
}

.call-btn {
    width: 100%;
    margin-bottom: 15px;
    padding: 14px;
    border-radius: 10px;
    background: #B88B8D !important;
    border-color: #B88B8D !important;
    font-size: 16px;
    font-weight: 600;
    transition: all 0.3s ease;
}

.call-btn:hover {
    background: #A67B7D !important;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(184, 139, 141, 0.2);
}

.service-time {
    font-size: 13px;
    color: #999;
    margin-top: 10px;
}

/* 电话弹窗 */
.phone-dialog-content {
    text-align: center;
    padding: 30px 0;
}

.dialog-icon {
    margin-bottom: 25px;
    padding: 20px;
    background: rgba(184, 139, 141, 0.1);
    border-radius: 50%;
    display: inline-block;
}

.dialog-icon,
.dialog-icon :deep(svg) {
    color: #B88B8D !important;
}

.phone-number {
    font-size: 28px;
    font-weight: bold;
    color: #B88B8D;
    margin-bottom: 35px;
    text-shadow: 0 1px 2px rgba(184, 139, 141, 0.2);
}

.phone-actions {
    display: flex;
    gap: 15px;
    justify-content: center;
}

:deep(.el-button--primary) {
    background-color: #B88B8D !important;
    border-color: #B88B8D !important;
    color: #ffffff !important;
}

:deep(.el-button--primary:hover) {
    background-color: #A67B7D !important;
    border-color: #A67B7D !important;
}

:deep(.el-button:not(.el-button--primary):hover) {
    color: #928DA8 !important;
    border-color: #928DA8 !important;
    background-color: rgba(146, 141, 168, 0.05) !important;
}

/* 响应式调整 */
@media (max-width: 480px) {
    .content {
        padding: 15px;
    }

    .service-section {
        padding: 30px 15px;
    }

    .hotline-number {
        font-size: 24px;
    }

    .phone-number {
        font-size: 24px;
    }

    .call-btn {
        padding: 12px;
        font-size: 14px;
    }
}
</style>