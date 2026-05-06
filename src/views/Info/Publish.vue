<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import request from '@/utils/request'

const router = useRouter()
const form = ref({ title: '', type: '', content: '' })
const showSuccess = ref(false)
const isSubmitting = ref(false)

const submitPublish = async () => {
  if (!form.value.title) return ElMessage.warning('请输入标题')
  if (!form.value.type) return ElMessage.warning('请选择类型')
  if (!form.value.content) return ElMessage.warning('请输入内容')

  isSubmitting.value = true

  try {
    const payload = {
      title: form.value.title,
      typeTag: form.value.type,
      content: form.value.content,
      time: new Date().toLocaleString()
    }
    const res: any = await request.post('https://mock.presstime.cn/mock/6959bac04f1762182ebc4c64/info/publish', payload)

    if (res.data.code === 200) {
      showSuccess.value = true
    } else {
      ElMessage.error(res.data.msg || '发布失败')
    }
  } catch (error) {
    ElMessage.error('网络请求失败，请稍后重试')
    console.error('发布接口报错:', error)
  } finally {
    isSubmitting.value = false
  }
}

const handleSuccessClose = () => {
  showSuccess.value = false
  router.back()
}
</script>

<template>
  <div class="publish-page">
    <div class="publish-header">
      <el-button text @click="router.back()" class="back-btn">
        <el-icon>
          <ArrowLeft />
        </el-icon>
      </el-button>
      <h2 class="header-title">发布信息</h2>
      <div class="header-placeholder"></div>
    </div>

    <div class="main-content">
      <div class="card-box">
        <el-form :model="form" label-position="top" class="publish-form">

          <div class="form-item">
            <div class="custom-label">信息标题</div>
            <el-input v-model="form.title" placeholder="请输入标题（20字内）" maxlength="20" show-word-limit clearable
              class="custom-input" />
          </div>

          <div class="form-item">
            <div class="custom-label">信息类型</div>
            <el-select v-model="form.type" placeholder="请选择分类" clearable class="custom-select">
              <el-option label="系统公告" value="系统公告" />
              <el-option label="活动优惠" value="活动优惠" />
              <el-option label="订单通知" value="订单通知" />
              <el-option label="其他信息" value="其他" />
            </el-select>
          </div>

          <div class="form-item">
            <div class="custom-label">详细内容</div>
            <el-input v-model="form.content" type="textarea" :rows="8" placeholder="请输入详细内容..." maxlength="200"
              show-word-limit class="custom-textarea" />
          </div>

        </el-form>
      </div>

      <div class="footer-action">
        <el-button type="primary" class="publish-btn" :loading="isSubmitting" @click="submitPublish">
          立即发布
        </el-button>
      </div>
    </div>

    <el-dialog v-model="showSuccess" width="85%" class="custom-dialog" :show-close="false" :close-on-click-modal="true">
      <div class="dialog-content">
        <div class="success-icon">✓</div>
        <h3 class="dialog-title">发布成功!</h3>
        <p class="dialog-desc">您的信息已同步给所有用户</p>
      </div>
      <template #footer>
        <el-button @click="handleSuccessClose" class="btn-confirm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.publish-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #f6fbf9 0%, #e8f5f0 100%);
  overflow: hidden;
  position: relative;
  z-index: 100;
}

.publish-header {
  height: 56px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  border-bottom: 1px solid rgba(137, 190, 167, 0.15);
  box-shadow: 0 2px 12px rgba(137, 190, 167, 0.08);
}

.back-btn {
  color: #714d5e;
  font-size: 20px;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.2s;
}

.back-btn:hover {
  background: rgba(137, 190, 167, 0.1);
}

.header-title {
  font-size: 17px;
  color: #714d5e;
  margin: 0;
  font-weight: 600;
}

.header-placeholder {
  width: 36px;
}

.main-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px 16px;
  -webkit-overflow-scrolling: touch;
}

.card-box {
  background: white;
  border-radius: 16px;
  padding: 24px 20px;
  box-shadow: 0 4px 20px rgba(113, 77, 94, 0.06);
  border: 1px solid rgba(137, 190, 167, 0.1);
}

.publish-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-item {
  margin-bottom: 16px;
}

.custom-label {
  font-size: 14px;
  font-weight: 600;
  color: #714d5e;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.custom-label::before {
  content: '';
  width: 4px;
  height: 14px;
  background: linear-gradient(180deg, #7FB8A3, #C1E8D8);
  border-radius: 2px;
}

:deep(.el-input__wrapper),
:deep(.el-select__wrapper),
:deep(.el-textarea__inner) {
  background-color: #f8faf9 !important;
  box-shadow: none !important;
  border: 1px solid #e4ece8 !important;
  border-radius: 10px !important;
  padding: 12px 14px !important;
  transition: all 0.2s ease;
}

:deep(.el-input__wrapper:hover),
:deep(.el-select__wrapper:hover),
:deep(.el-textarea__inner:hover) {
  border-color: #7FB8A3 !important;
}

:deep(.el-input__wrapper.is-focus),
:deep(.el-select__wrapper.is-focused),
:deep(.el-textarea__inner:focus) {
  border-color: #7FB8A3 !important;
  background-color: white !important;
  box-shadow: 0 0 0 3px rgba(127, 184, 163, 0.15) !important;
}

:deep(.el-input__inner),
:deep(.el-textarea__inner) {
  color: #4a5568;
  font-size: 15px;
}

:deep(.el-input__placeholder),
:deep(.el-select__placeholder) {
  color: #a0b4ad !important;
  font-size: 14px;
}

:deep(.el-select__wrapper) {
  min-height: 46px !important;
}

:deep(.el-textarea__inner) {
  resize: none;
  line-height: 1.6;
}

.footer-action {
  margin-top: 24px;
}

.publish-btn {
  width: 100%;
  height: 50px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #7FB8A3 0%, #68A08C 100%);
  border: none;
  box-shadow: 0 4px 14px rgba(127, 184, 163, 0.35);
  transition: all 0.3s ease;
  letter-spacing: 2px;
}

.publish-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(137, 190, 167, 0.45);
}

.publish-btn:active {
  transform: translateY(0);
}

:deep(.el-dialog) {
  border-radius: 20px;
  overflow: hidden;
  margin: 0 auto;
  max-width: 340px;
  width: 90% !important;
  position: fixed;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  z-index: 200;
}

:deep(.el-overlay) {
  background: rgba(113, 77, 94, 0.4) !important;
  backdrop-filter: blur(4px);
  z-index: 199 !important;
}

.dialog-content {
  text-align: center;
  padding: 8px 0;
}

.success-icon {
  width: 64px;
  height: 64px;
  background: linear-gradient(135deg, #E8F7F3 0%, #D4F0E9 100%);
  color: #68A08C;
  font-size: 32px;
  line-height: 64px;
  border-radius: 50%;
  margin: 0 auto 16px;
  font-weight: 300;
}

.dialog-title {
  font-size: 20px;
  color: #714d5e;
  margin: 0 0 8px;
  font-weight: 600;
}

.dialog-desc {
  color: #8fa89c;
  font-size: 14px;
  margin: 0;
}

.btn-confirm {
  width: 100%;
  height: 46px;
  border-radius: 10px;
  background: linear-gradient(135deg, #7FB8A3 0%, #68A08C 100%);
  border: none;
  color: white;
  font-weight: 600;
  font-size: 15px;
  transition: all 0.2s;
}

.btn-confirm:hover {
  background: linear-gradient(135deg, #68A08C 0%, #5A8A7C 100%);
}

@media (min-width: 768px) {
  .main-content {
    padding: 30px 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .card-box {
    width: 100%;
    max-width: 560px;
    padding: 28px 24px;
    border-radius: 20px;
  }

  .footer-action {
    width: 100%;
    max-width: 560px;
  }

  :deep(.el-dialog) {
    max-width: 400px;
  }
}

@media (max-width: 480px) {
  .publish-header {
    height: 52px;
    padding: 0 12px;
  }

  .header-title {
    font-size: 16px;
  }

  .main-content {
    padding: 16px 12px;
  }

  .card-box {
    padding: 20px 16px;
    border-radius: 14px;
  }

  .custom-label {
    font-size: 13px;
    margin-bottom: 8px;
  }

  :deep(.el-input__wrapper),
  :deep(.el-select__wrapper),
  :deep(.el-textarea__inner) {
    padding: 10px 12px !important;
    border-radius: 8px !important;
  }

  :deep(.el-select__wrapper) {
    min-height: 42px !important;
  }

  :deep(.el-input__inner),
  :deep(.el-textarea__inner) {
    font-size: 14px;
  }

  .publish-btn {
    height: 46px;
    font-size: 15px;
    border-radius: 10px;
  }

  .success-icon {
    width: 56px;
    height: 56px;
    font-size: 28px;
    line-height: 56px;
  }

  .dialog-title {
    font-size: 18px;
  }
}
</style>