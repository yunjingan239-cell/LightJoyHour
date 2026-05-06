<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, Promotion, Check, CircleClose } from '@element-plus/icons-vue'
import BackIcon from '@/components/BackIcon.vue'

defineOptions({
  name: 'add-note'
})

const router = useRouter()

// 表单数据
const formData = reactive({
  title: '',
  status: '研发中',
  image: '',
  content: '',
  tags: [] as string[]
})

// 隐藏的文件输入框
const fileInputRef = ref<HTMLInputElement | null>(null)

// 预览图片URL
const previewImage = ref<string>('')

// 状态选项
const statusOptions = ['研发中', '调数据', '已上线', '讨论中']

// 标签输入框内容
const newTag = ref('')

// 标签颜色配置
const tagColors = [
  { bg: '#FFF7F8', color: '#D4868E', border: '#FFCED3' },
  { bg: '#FCF8F0', color: '#B98F4F', border: '#EBD8B1' },
  { bg: '#F5EEFF', color: '#9B82D7', border: '#D4C8F0' },
  { bg: '#E8F5F0', color: '#68A08C', border: '#A8D9C8' },
  { bg: '#E8F4FF', color: '#4F8FB8', border: '#A8D4E8' }
]

// 获取标签颜色
const getTagColor = (index: number) => {
  return tagColors[index % tagColors.length]
}

// 鼠标位置
const mousePos = ref({ x: 0, y: 0 })

// 输入状态
const isSubmitting = ref(false)
const isFormValid = ref(false)

// 处理鼠标移动
const handleMouseMove = (e: MouseEvent) => {
  mousePos.value = { x: e.clientX, y: e.clientY }
}

// 处理封面上传
const handleUpload = () => {
  fileInputRef.value?.click()
}

// 处理文件选择
const handleFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  
  if (file) {
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      console.log('请选择图片文件')
      return
    }
    
    // 验证文件大小 (最大 5MB)
    if (file.size > 5 * 1024 * 1024) {
      console.log('图片大小不能超过 5MB')
      return
    }
    
    // 创建预览URL
    const reader = new FileReader()
    reader.onload = (event) => {
      const imageData = event.target?.result as string
      previewImage.value = imageData
      formData.image = imageData
    }
    reader.readAsDataURL(file)
  }
}

// 移除图片
const removeImage = () => {
  previewImage.value = ''
  formData.image = ''
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

// 添加标签
const addTag = () => {
  const tag = newTag.value.trim()
  if (tag && !formData.tags.includes(tag) && formData.tags.length < 8) {
    formData.tags.push(tag)
    newTag.value = ''
  }
}

// 删除标签
const removeTag = (tag: string) => {
  const index = formData.tags.indexOf(tag)
  if (index > -1) {
    formData.tags.splice(index, 1)
  }
}

// 处理标签输入回车
const handleTagKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    e.preventDefault()
    addTag()
  }
}

// 获取当前用户昵称
const getCurrentAuthor = () => {
  const savedUser = localStorage.getItem('my_app_user_info')
  if (savedUser) {
    try {
      const user = JSON.parse(savedUser)
      return user.nickname || '我'
    } catch {
      return '我'
    }
  }
  return '我'
}

// 处理表单提交
const handleSubmit = async () => {
  if (!formData.title || !formData.content) {
    return
  }
  
  isSubmitting.value = true
  
  // 获取当前用户头像
  const savedUser = localStorage.getItem('my_app_user_info')
  const currentUser = savedUser ? JSON.parse(savedUser) : null
  const currentUserAvatar = currentUser?.avatar || ''
  
  // 创建笔记对象
  const newNote = {
    id: Date.now(),
    title: formData.title,
    content: formData.content,
    status: formData.status,
    image: previewImage.value || '',
    author: getCurrentAuthor(),
    avatar: currentUserAvatar,
    likes: 0,
    createTime: new Date().toISOString(),
    tags: [...formData.tags]
  }
  
  // 从本地存储获取现有笔记
  const savedNotes = localStorage.getItem('localNotes')
  const notes = savedNotes ? JSON.parse(savedNotes) : []
  
  // 添加新笔记到列表开头
  notes.unshift(newNote)
  
  // 保存到本地存储
  localStorage.setItem('localNotes', JSON.stringify(notes))
  
  // 模拟提交延迟
  await new Promise(resolve => setTimeout(resolve, 500))
  
  // 发布成功后跳转到菜单开发页面
  router.push('/manage?active=menu')
}

// 处理取消
const goBack = () => {
  router.push('/manage?active=menu')
}

// 监听表单变化
watch(
  () => [formData.title, formData.content],
  () => {
    isFormValid.value = formData.title.trim() !== '' && formData.content.trim() !== ''
  },
  { immediate: true }
)

onMounted(() => {
  window.addEventListener('mousemove', handleMouseMove)
})
</script>

<template>
  <div class="add-note-container" @mousemove="handleMouseMove">
    <!-- 背景动画 -->
    <div class="background-animation">
      <div class="bg-blob blob-1"></div>
      <div class="bg-blob blob-2"></div>
      <div class="bg-blob blob-3"></div>
    </div>
    
    <div class="header">
      <div class="back-btn" @click="goBack">
        <BackIcon />
      </div>
      <h1 class="title">添加研发笔记</h1>
    </div>

    <div class="content">
      <!-- 隐藏的文件输入框 -->
      <input
        ref="fileInputRef"
        type="file"
        accept="image/*"
        class="hidden-input"
        @change="handleFileChange"
      >
      
      <!-- 封面图片 -->
      <div class="form-section animate-item" style="--delay: 1">
        <div class="section-label">封面图片</div>
        <div class="upload-area" :class="{ 'has-image': previewImage }" @click="handleUpload">
          <!-- 图片预览 -->
          <div v-if="previewImage" class="image-preview">
            <img :src="previewImage" alt="封面预览" class="preview-img">
            <div class="preview-overlay">
              <div class="change-text">点击更换图片</div>
            </div>
            <button class="remove-btn" @click.stop="removeImage">
              <el-icon><Plus /></el-icon>
            </button>
          </div>
          <!-- 上传占位符 -->
          <div v-else class="upload-placeholder">
            <div class="plus-icon">
              <el-icon><Plus /></el-icon>
            </div>
            <span class="upload-text">点击上传灵感瞬间</span>
            <span class="upload-subtext">支持 JPG、PNG 格式</span>
          </div>
        </div>
      </div>

      <!-- 标题 -->
      <div class="form-section animate-item" style="--delay: 2">
        <div class="section-label">标题</div>
        <div class="input-wrapper">
          <input 
            type="text" 
            class="note-input" 
            v-model="formData.title"
            placeholder="起个吸引人的标题吧..."
          >
          <div class="input-indicator"></div>
        </div>
      </div>

      <!-- 阶段状态 -->
      <div class="form-section animate-item" style="--delay: 3">
        <div class="section-label">阶段状态</div>
        <div class="status-tags">
          <div 
            v-for="(status, index) in statusOptions" 
            :key="status"
            class="status-tag"
            :class="{ active: formData.status === status }"
            :style="{ '--tag-delay': index * 0.1 + 's' }"
            @click="formData.status = status"
          >
            {{ status }}
          </div>
        </div>
      </div>

      <!-- 风味标签 -->
      <div class="form-section animate-item" style="--delay: 3.5">
        <div class="section-label">风味标签</div>
        
        <!-- 已选标签 -->
        <div v-if="formData.tags.length > 0" class="selected-tags">
          <div 
            v-for="(tag, index) in formData.tags" 
            :key="tag"
            class="selected-tag"
            :style="{ backgroundColor: getTagColor(index).bg, color: getTagColor(index).color, borderColor: getTagColor(index).border }"
          >
            <span>{{ tag }}</span>
            <button class="tag-remove" @click="removeTag(tag)">
              <el-icon><CircleClose /></el-icon>
            </button>
          </div>
        </div>
        
        <!-- 自定义标签输入 -->
        <div class="custom-tag-input">
          <input 
            type="text" 
            v-model="newTag"
            @keydown="handleTagKeydown"
            placeholder="输入自定义标签，回车添加"
            class="tag-input"
            :disabled="formData.tags.length >= 8"
          >
          <button 
            class="add-tag-btn" 
            @click="addTag"
            :disabled="!newTag.trim() || formData.tags.length >= 8"
          >
            添加
          </button>
        </div>
        
        <div v-if="formData.tags.length >= 8" class="tag-limit">
          最多添加8个标签
        </div>
      </div>

      <!-- 手记内容 -->
      <div class="form-section animate-item" style="--delay: 4">
        <div class="section-label">手记内容</div>
        <div class="textarea-wrapper">
          <textarea 
            class="note-textarea" 
            v-model="formData.content"
            placeholder="记录下这次的美味调整吧..."
          ></textarea>
          <div class="textarea-indicator"></div>
          <div class="char-count">{{ formData.content.length }} 字</div>
        </div>
      </div>

      <!-- 发布按钮 -->
      <div class="submit-section animate-item" style="--delay: 5">
        <button 
          class="submit-btn" 
          @click="handleSubmit"
          :class="{ active: isFormValid, submitting: isSubmitting }"
          :disabled="!isFormValid || isSubmitting"
        >
          <el-icon v-if="!isSubmitting" class="btn-icon"><Promotion /></el-icon>
          <el-icon v-else class="btn-icon loading-icon"><Check /></el-icon>
          <span v-if="!isSubmitting">发布手记</span>
          <span v-else>发布中...</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.add-note-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #fafcfb 0%, #f5f9f7 50%, #f0f7f4 100%);
  color: #2d3748;
  position: relative;
  overflow-x: hidden;
  overflow-y: auto;
}

/* 背景动画 */
.background-animation {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
}

.bg-blob {
  position: absolute;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(141, 166, 141, 0.05) 0%, rgba(141, 166, 141, 0) 70%);
  animation: blob-move 20s infinite ease-in-out;
}

.blob-1 {
  width: 300px;
  height: 300px;
  top: -50px;
  left: -50px;
  animation-delay: 0s;
}

.blob-2 {
  width: 200px;
  height: 200px;
  bottom: -25px;
  right: -25px;
  animation-delay: 5s;
}

.blob-3 {
  width: 150px;
  height: 150px;
  top: 50%;
  right: 10%;
  animation-delay: 10s;
}

@keyframes blob-move {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  25% {
    transform: translate(15px, 15px) scale(1.05);
  }
  50% {
    transform: translate(0, 30px) scale(0.95);
  }
  75% {
    transform: translate(-15px, 15px) scale(1);
  }
}

.header {
  position: sticky;
  top: 0;
  display: flex;
  align-items: center;
  height: 64px;
  padding: 0 16px;
  background-color: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  z-index: 10;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

/* 隐藏的文件输入框 */
.hidden-input {
  display: none;
}

/* 图片预览样式 */
.image-preview {
  width: 100%;
  height: 100%;
  position: relative;
  border-radius: 18px;
  overflow: hidden;
}

.preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.image-preview:hover .preview-overlay {
  opacity: 1;
}

.change-text {
  color: white;
  font-size: 14px;
  font-weight: 500;
  padding: 8px 16px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 20px;
}

.remove-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.5);
  border: none;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: rotate(45deg);
  transition: all 0.3s ease;
}

.remove-btn:hover {
  background: rgba(232, 168, 124, 0.9);
  transform: rotate(45deg) scale(1.1);
}

.upload-area.has-image {
  border: none;
  background: transparent;
}

.back-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
  border: 1px solid #f0f1f2;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  position: relative;
  overflow: hidden;
}

.back-btn:hover {
  transform: translateX(-4px);
  box-shadow: 0 4px 12px rgba(141, 166, 141, 0.2);
  background-color: #f8fafc;
}

.back-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(141, 166, 141, 0.1), transparent);
  transition: 0.5s;
}

.back-btn:hover::before {
  left: 100%;
}

.title {
  flex: 1;
  text-align: center;
  font-size: 18px;
  font-weight: 800;
  color: #1a202c;
  margin-right: 40px;
  position: relative;
  display: inline-block;
}

.title-text {
  position: relative;
  z-index: 2;
  background: linear-gradient(90deg, #1a202c, #8da68d, #1a202c);
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: text-shine 3s ease-in-out infinite;
}

@keyframes text-shine {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}

.title-highlight {
  position: absolute;
  bottom: -2px;
  left: 50%;
  transform: translateX(-50%);
  width: 60%;
  height: 3px;
  background: linear-gradient(90deg, transparent, #8da68d, transparent);
  border-radius: 2px;
  animation: line-pulse 2s ease-in-out infinite;
}

@keyframes line-pulse {
  0%, 100% { opacity: 0.5; transform: translateX(-50%) scaleX(0.8); }
  50% { opacity: 1; transform: translateX(-50%) scaleX(1.2); }
}

.content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  position: relative;
  z-index: 1;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  position: relative;
}

.section-label {
  font-size: 16px;
  font-weight: 700;
  color: #1a202c;
}

/* 上传区域 */
.upload-area {
  width: 100%;
  aspect-ratio: 16/9;
  background-color: #f8fafc;
  border: 2px dashed #e2e8f0;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  position: relative;
  overflow: hidden;
}

.upload-area::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  background: radial-gradient(circle, rgba(141, 166, 141, 0.2) 0%, transparent 70%);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  transition: all 0.6s ease;
}

.upload-area:hover::before {
  width: 300px;
  height: 300px;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  transition: all 0.3s ease;
}

.upload-area:hover {
  border-color: #8da68d;
  background-color: #f0f7f3;
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(141, 166, 141, 0.1);
}

.upload-area:hover .plus-icon {
  transform: scale(1.1) rotate(90deg);
  background-color: #8da68d;
  color: #ffffff;
  box-shadow: 0 8px 24px rgba(141, 166, 141, 0.3);
}

.upload-area:hover .upload-text {
  color: #8da68d;
  transform: translateY(-2px);
}

.upload-area:active {
  transform: scale(0.98) translateY(0);
}

.plus-icon {
  width: 48px;
  height: 48px;
  background-color: #ffffff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #8da68d;
  font-size: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
  position: relative;
}

.plus-icon::after {
  content: '';
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border: 2px solid #8da68d;
  border-radius: 50%;
  opacity: 0;
  transform: scale(0.8);
  transition: all 0.3s ease;
}

.upload-area:hover .plus-icon::after {
  opacity: 1;
  transform: scale(1);
}

.upload-text {
  font-size: 14px;
  color: #94a3b8;
  font-weight: 500;
  transition: all 0.3s ease;
}

.upload-subtext {
  font-size: 12px;
  color: #cbd5e1;
  transition: all 0.3s ease;
}

.upload-area:hover .upload-subtext {
  color: #8da68d;
}

/* 输入框 */
.input-wrapper, .textarea-wrapper {
  background-color: #f8fafc;
  border-radius: 16px;
  padding: 4px;
  transition: all 0.3s ease;
  border: 1px solid transparent;
  position: relative;
  overflow: hidden;
}

.input-wrapper:focus-within, .textarea-wrapper:focus-within {
  background-color: #ffffff;
  border-color: #8da68d;
  box-shadow: 0 4px 12px rgba(141, 166, 141, 0.1);
  transform: translateY(-2px);
}

.input-indicator, .textarea-indicator {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 2px;
  width: 0;
  background: linear-gradient(90deg, #8da68d, #a3cdbb);
  transition: width 0.3s ease;
}

.input-wrapper:focus-within .input-indicator,
.textarea-wrapper:focus-within .textarea-indicator {
  width: 100%;
}

.note-input {
  width: 100%;
  height: 56px;
  background: transparent;
  border: none;
  padding: 0 16px;
  font-size: 15px;
  color: #1a202c;
  outline: none;
  transition: all 0.3s ease;
}

.note-textarea {
  width: 100%;
  min-height: 200px;
  background: transparent;
  border: none;
  padding: 16px 16px 40px 16px;
  font-size: 15px;
  color: #1a202c;
  outline: none;
  resize: none;
  line-height: 1.6;
  transition: all 0.3s ease;
}

.note-input::placeholder, .note-textarea::placeholder {
  color: #cbd5e1;
  transition: all 0.3s ease;
}

.input-wrapper:focus-within .note-input::placeholder,
.textarea-wrapper:focus-within .note-textarea::placeholder {
  color: #94a3b8;
  transform: translateY(-4px);
  opacity: 0.8;
}

.char-count {
  position: absolute;
  bottom: 8px;
  right: 16px;
  font-size: 12px;
  color: #94a3b8;
  transition: all 0.3s ease;
}

.textarea-wrapper:focus-within .char-count {
  color: #8da68d;
}

/* 状态标签 */
.status-tags {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.status-tag {
  padding: 10px 20px;
  background-color: #ffffff;
  border-radius: 24px;
  font-size: 14px;
  color: #64748b;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid #e2e8f0;
  animation: tag-in 0.5s ease both;
  animation-delay: var(--tag-delay);
  display: flex;
  align-items: center;
  gap: 6px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

@keyframes tag-in {
  from { opacity: 0; transform: translateY(10px) scale(0.9); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.status-tag::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(230, 200, 210, 0.2), transparent);
  transition: 0.5s;
}

.status-tag:hover::before {
  left: 100%;
}

.status-tag:hover {
  color: #c8a8b8;
  border-color: #e6c8d2;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(230, 200, 210, 0.2);
}

.status-tag.active {
  background: linear-gradient(135deg, #e6c8d2, #d8b8c8);
  color: #ffffff;
  border-color: #e6c8d2;
  box-shadow: 0 4px 12px rgba(230, 200, 210, 0.3);
  font-weight: 600;
  transform: translateY(-2px);
}

.status-check {
  font-size: 12px;
  animation: check-pulse 0.5s ease-out;
}

@keyframes check-pulse {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  50% {
    transform: scale(1.2);
    opacity: 1;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

/* 风味标签 */
.selected-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.selected-tag {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  animation: tag-pop 0.3s ease;
}

@keyframes tag-pop {
  0% { transform: scale(0.8); opacity: 0; }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); opacity: 1; }
}

.tag-remove {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: none;
  background: rgba(0, 0, 0, 0.1);
  color: inherit;
  font-size: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.tag-remove:hover {
  background: rgba(0, 0, 0, 0.2);
  transform: rotate(90deg);
}

.custom-tag-input {
  display: flex;
  gap: 8px;
}

.tag-input {
  flex: 1;
  height: 40px;
  padding: 0 14px;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  font-size: 14px;
  outline: none;
  transition: all 0.3s ease;
}

.tag-input:focus {
  background-color: white;
  border-color: #68A08C;
  box-shadow: 0 0 0 3px rgba(104, 160, 140, 0.1);
}

.tag-input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.add-tag-btn {
  padding: 0 20px;
  background: linear-gradient(135deg, #68A08C 0%, #7FB8A3 100%);
  color: white;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.add-tag-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(104, 160, 140, 0.3);
}

.add-tag-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.tag-limit {
  font-size: 12px;
  color: #E8A87C;
  margin-top: 8px;
}

/* 发布按钮 */
.submit-section {
  margin-top: 20px;
  padding-bottom: 40px;
}

.submit-btn {
  width: 100%;
  height: 56px;
  background: linear-gradient(135deg, #8da68d 0%, #a3cdbb 100%);
  color: #ffffff;
  border: none;
  border-radius: 28px;
  font-size: 16px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(141, 166, 141, 0.2);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  opacity: 0.6;
}

.submit-btn.active {
  opacity: 1;
  box-shadow: 0 6px 16px rgba(141, 166, 141, 0.3);
}

.submit-btn::after {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: 0.5s;
}

.submit-btn:hover::after {
  left: 100%;
}

.submit-btn.active:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(141, 166, 141, 0.4);
}

.submit-btn:active {
  transform: scale(0.98) translateY(0);
  box-shadow: 0 4px 12px rgba(141, 166, 141, 0.2);
}

.btn-icon {
  font-size: 18px;
  transition: transform 0.3s ease;
}

.submit-btn:hover .btn-icon {
  transform: translateX(4px);
}

.loading-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.submit-btn.submitting {
  background: linear-gradient(135deg, #64748b 0%, #94a3b8 100%);
  cursor: not-allowed;
}

/* 进场动画 */
.animate-item {
  animation: slide-up 0.6s ease both;
  animation-delay: calc(var(--delay) * 0.1s);
}

@keyframes slide-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式 */
@media (max-width: 768px) {
  .content {
    padding: 16px;
    gap: 20px;
  }
  
  .upload-area {
    aspect-ratio: 4/3;
  }
  
  .note-textarea {
    min-height: 150px;
  }
  
  .status-tags {
    gap: 8px;
  }
  
  .status-tag {
    padding: 6px 14px;
    font-size: 13px;
  }
}
</style>
