<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 表单数据
const formData = reactive({
  name: '',
  price: 0,
  category: '',
  description: '',
  tags: '',
  image: ''
})

// 图片预览
const imagePreview = ref('')

// 表单验证
const errors = reactive({
  name: '',
  price: '',
  category: '',
  image: ''
})

// 处理图片上传
const handleImageUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    const file = target.files[0]
    const reader = new FileReader()
    
    reader.onload = (e) => {
      const result = e.target?.result
      if (result) {
        imagePreview.value = result as string
        formData.image = result as string
      }
    }
    
    reader.readAsDataURL(file)
  }
}

// 验证表单
const validateForm = () => {
  let isValid = true
  
  // 重置错误信息
  Object.keys(errors).forEach(key => {
    errors[key as keyof typeof errors] = ''
  })
  
  // 验证菜品名称
  if (!formData.name.trim()) {
    errors.name = '请输入菜品名称'
    isValid = false
  }
  
  // 验证价格
  if (formData.price <= 0) {
    errors.price = '请输入有效的价格'
    isValid = false
  }
  
  // 验证分类
  if (!formData.category.trim()) {
    errors.category = '请输入菜品分类'
    isValid = false
  }
  
  // 验证图片
  if (!formData.image) {
    errors.image = '请上传菜品图片'
    isValid = false
  }
  
  return isValid
}

// 提交表单
const handleSubmit = () => {
  if (validateForm()) {
    // 这里可以添加提交到后端的逻辑
    console.log('提交菜品信息:', formData)
    
    // 模拟提交成功
    // 移除 alert，直接跳转
    router.push('/home')
  }
}

// 返回上一页
const goBack = () => {
  router.push('/home')
}
</script>

<template>
  <div class="add-dish">
    <div class="add-dish-header">
      <button class="back-btn" @click="goBack">
        <el-icon><ele-ArrowLeft /></el-icon>
      </button>
      <h1 class="page-title">添加菜品</h1>
      <div class="placeholder"></div>
    </div>
    
    <div class="add-dish-content">
      <div class="form-card">
        <form @submit.prevent="handleSubmit">
          <!-- 图片上传 -->
          <div class="form-item">
            <label class="form-label">菜品图片</label>
            <div class="image-upload">
              <input 
                type="file" 
                id="image-upload" 
                accept="image/*" 
                @change="handleImageUpload"
                class="file-input"
              />
              <label for="image-upload" class="upload-label">
                <div v-if="!imagePreview" class="upload-placeholder">
                  <el-icon class="upload-icon"><ele-Picture /></el-icon>
                  <span class="upload-text">上传图片</span>
                </div>
                <div v-else class="upload-preview-container">
                  <img :src="imagePreview" class="upload-preview" alt="菜品图片" />
                  <button type="button" class="remove-image" @click.stop="imagePreview = ''; formData.image = ''">
                    <el-icon><ele-Close /></el-icon>
                  </button>
                </div>
              </label>
              <p v-if="errors.image" class="error-message">{{ errors.image }}</p>
            </div>
          </div>
          
          <!-- 菜品名称 -->
          <div class="form-item">
            <label for="name" class="form-label">菜品名称</label>
            <input 
              type="text" 
              id="name" 
              v-model="formData.name" 
              class="form-input"
              placeholder="请输入菜品名称"
            />
            <p v-if="errors.name" class="error-message">{{ errors.name }}</p>
          </div>
          
          <!-- 价格 -->
          <div class="form-item">
            <label for="price" class="form-label">价格</label>
            <div class="price-input-container">
              <span class="price-symbol">¥</span>
              <input 
                type="number" 
                id="price" 
                v-model.number="formData.price" 
                class="form-input price-input"
                placeholder="0.00"
                min="0" 
                step="0.01"
              />
            </div>
            <p v-if="errors.price" class="error-message">{{ errors.price }}</p>
          </div>
          
          <!-- 分类 -->
          <div class="form-item">
            <label for="category" class="form-label">分类</label>
            <input 
              type="text" 
              id="category" 
              v-model="formData.category" 
              class="form-input"
              placeholder="请输入菜品分类"
            />
            <p v-if="errors.category" class="error-message">{{ errors.category }}</p>
          </div>
          
          <!-- 描述 -->
          <div class="form-item">
            <label for="description" class="form-label">描述</label>
            <textarea 
              id="description" 
              v-model="formData.description" 
              class="form-textarea"
              placeholder="请输入菜品描述"
              rows="4"
            ></textarea>
          </div>
          
          <!-- 标签 -->
          <div class="form-item">
            <label for="tags" class="form-label">标签</label>
            <input 
              type="text" 
              id="tags" 
              v-model="formData.tags" 
              class="form-input"
              placeholder="请输入菜品标签，用逗号分隔"
            />
            <p class="form-hint">例如：招牌, 热销, 新品</p>
          </div>
          
          <!-- 提交按钮 -->
          <button type="submit" class="submit-btn">
            <span class="submit-text">保存</span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.add-dish {
  min-height: 100vh;
  background: linear-gradient(135deg, #F4F9F7 0%, #E8F2EF 100%);
  padding-bottom: 40px;
}

.add-dish-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
  padding: 0 20px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(242, 243, 245, 0.8);
  position: sticky;
  top: 0;
  z-index: 10;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.back-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: rgba(207, 167, 181, 0.1);
  color: var(--primary);
  font-size: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.back-btn:hover {
  background: rgba(207, 167, 181, 0.2);
  transform: scale(1.05);
}

.page-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-main);
  margin: 0;
  letter-spacing: 0.5px;
}

.placeholder {
  width: 40px;
}

.add-dish-content {
  padding: 24px 20px;
}

.form-card {
  background: white;
  border-radius: 16px;
  padding: 32px 24px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.form-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1);
}

.form-item {
  margin-bottom: 28px;
}

.form-label {
  display: block;
  font-size: 15px;
  font-weight: 600;
  color: var(--text-main);
  margin-bottom: 12px;
  letter-spacing: 0.3px;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 16px 20px;
  border: 2px solid var(--border-color);
  border-radius: 12px;
  font-size: 15px;
  color: var(--text-main);
  background: var(--bg-white);
  box-sizing: border-box;
  transition: all 0.3s ease;
  font-family: inherit;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(207, 167, 181, 0.1);
  transform: translateY(-1px);
}

.form-textarea {
  resize: vertical;
  min-height: 120px;
  line-height: 1.5;
}

.price-input-container {
  position: relative;
  display: flex;
  align-items: center;
}

.price-symbol {
  position: absolute;
  left: 20px;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-main);
  pointer-events: none;
}

.price-input {
  padding-left: 36px !important;
}

.image-upload {
  position: relative;
}

.file-input {
  display: none;
}

.upload-label {
  display: block;
  width: 150px;
  height: 150px;
  border: 2px dashed var(--border-color);
  border-radius: 12px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  background: #f9f9f9;
}

.upload-label:hover {
  border-color: var(--primary);
  background: rgba(207, 167, 181, 0.05);
  transform: translateY(-2px);
}

.upload-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.upload-icon {
  font-size: 40px;
  color: var(--primary);
  margin-bottom: 8px;
  opacity: 0.7;
}

.upload-text {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-main);
}

.upload-preview-container {
  width: 100%;
  height: 100%;
  position: relative;
}

.upload-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 10px;
}

.remove-image {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  font-size: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  backdrop-filter: blur(5px);
}

.remove-image:hover {
  background: rgba(0, 0, 0, 0.8);
  transform: scale(1.1);
}

.error-message {
  font-size: 13px;
  color: #ff4d4f;
  margin-top: 8px;
  margin-bottom: 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

.form-hint {
  font-size: 13px;
  color: var(--text-muted);
  margin-top: 6px;
  margin-bottom: 0;
}

.submit-btn {
  width: 100%;
  padding: 18px;
  background: linear-gradient(135deg, #cfa7b5 0%, #b98996 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 4px 12px rgba(207, 167, 181, 0.3);
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(207, 167, 181, 0.4);
  background: linear-gradient(135deg, #b98996 0%, #a87a88 100%);
}

.submit-btn:active {
  transform: translateY(0);
  box-shadow: 0 2px 8px rgba(207, 167, 181, 0.3);
}

.submit-text {
  letter-spacing: 1px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .add-dish-content {
    padding: 16px 16px;
  }
  
  .form-card {
    padding: 24px 20px;
  }
  
  .form-item {
    margin-bottom: 24px;
  }
  
  .form-input,
  .form-textarea {
    padding: 14px 18px;
    font-size: 14px;
  }
  
  .upload-label {
    width: 120px;
    height: 120px;
  }
  
  .upload-icon {
    font-size: 32px;
  }
  
  .upload-text {
    font-size: 12px;
  }
  
  .submit-btn {
    padding: 16px;
    margin-top: 24px;
  }
}
</style>