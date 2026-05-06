<script setup lang="ts">
import { ref, reactive, watch, computed, onMounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Plus, Check, Promotion } from '@element-plus/icons-vue'
import BackIcon from '@/components/BackIcon.vue'

defineOptions({
  name: 'add-dish'
})

const router = useRouter()
const route = useRoute()

onMounted(() => {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      window.scrollTo(0, 0)
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
    })
  })
})

watch(() => route.path, () => {
  nextTick(() => {
    requestAnimationFrame(() => {
      window.scrollTo(0, 0)
    })
  })
})

const isEditMode = ref(false)
const editingDishId = ref<string | null>(null)

const title = computed(() => isEditMode.value ? '编辑菜品' : '添加菜品')

// 表单数据
const formData = reactive({
  name: '',
  price: '',
  image: '',
  desc: '',
  category: '',
  calories: '',
  protein: '',
  fat: '',
  carbs: '',
  monthSales: ''
})

// 隐藏的文件输入框
const fileInputRef = ref<HTMLInputElement | null>(null)

// 预览图片URL
const previewImage = ref<string>('')

// 分类选项 - 从本地存储获取现有分类，保持与点餐界面对齐
const categoryOptions = ref<string[]>(['轻食沙拉', '主食便当', '汤品', '饮品', '甜点', '其他'])

// 初始化分类选项 - 只使用点餐界面已有的分类
const initCategories = () => {
  const cachedMenuData = localStorage.getItem('menuData')
  if (cachedMenuData) {
    try {
      const menuData = JSON.parse(cachedMenuData)
      if (menuData.categories && Array.isArray(menuData.categories)) {
        // 只使用点餐界面已有的分类
        categoryOptions.value = menuData.categories.map((c: any) => c.name)
      }
    } catch (e) {
      console.error('Failed to parse menu data:', e)
    }
  }
}

initCategories()

// 初始化编辑模式
const initEditMode = () => {
  const dishId = route.params.id
  if (dishId && typeof dishId === 'string') {
    isEditMode.value = true
    editingDishId.value = dishId
    
    const cachedMenuData = localStorage.getItem('menuData')
    if (cachedMenuData) {
      try {
        const menuData = JSON.parse(cachedMenuData)
        const dish = menuData.dishes.find((d: any) => d.id.toString() === dishId)
        if (dish) {
          formData.name = dish.name
          formData.price = dish.price.toString()
          formData.image = dish.image || ''
          formData.desc = dish.desc || dish.description || ''
          formData.category = menuData.categories.find((c: any) => c.id === dish.categoryId)?.name || ''
          if (dish.nutrition) {
            formData.calories = dish.nutrition.calories?.replace(/kcal$/, '') || ''
            formData.protein = dish.nutrition.protein?.replace(/g$/, '') || ''
            formData.fat = dish.nutrition.fat?.replace(/g$/, '') || ''
            formData.carbs = dish.nutrition.carbs?.replace(/g$/, '') || ''
          }
          if (dish.salesVolume) {
            const salesMatch = dish.salesVolume.match(/月售\s*(\d+)/)
            if (salesMatch) {
              formData.monthSales = salesMatch[1]
            }
          }
          if (formData.image) {
            previewImage.value = formData.image
          }
        }
      } catch (e) {
        console.error('Failed to load dish for edit:', e)
      }
    }
  }
}

initEditMode()

// 输入状态
const isSubmitting = ref(false)
const isFormValid = ref(false)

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

// 处理表单提交
const handleSubmit = async () => {
  if (!formData.name || !formData.price) {
    return
  }
  
  isSubmitting.value = true
  
  const cachedMenuData = localStorage.getItem('menuData')
  let menuData: any
  
  if (cachedMenuData) {
    menuData = JSON.parse(cachedMenuData)
  } else {
    menuData = {
      categories: [
        { id: '1', name: '轻食沙拉' },
        { id: '2', name: '主食便当' },
        { id: '3', name: '汤品' },
        { id: '4', name: '饮品' },
        { id: '5', name: '甜点' },
        { id: '6', name: '其他' }
      ],
      dishes: []
    }
  }
  
  let categoryId = 'other'
  if (menuData.categories && formData.category) {
    const existingCategory = menuData.categories.find((c: any) => c.name === formData.category)
    if (existingCategory) {
      categoryId = existingCategory.id
    } else {
      const newCategoryId = (menuData.categories.length + 1).toString()
      menuData.categories.push({
        id: newCategoryId,
        name: formData.category
      })
      categoryId = newCategoryId
    }
  }
  
  const dishData = {
    categoryId: categoryId,
    name: formData.name,
    desc: formData.desc,
    price: parseFloat(formData.price) || 0,
    image: previewImage.value || '',
    tags: [] as string[],
    salesVolume: formData.monthSales ? `月售 ${formData.monthSales}+份` : '月售 0份',
    nutrition: (parseFloat(formData.calories) || 0) > 0 ? {
      calories: `${formData.calories}kcal`,
      protein: `${formData.protein}g`,
      fat: `${formData.fat}g`,
      carbs: `${formData.carbs}g`
    } : undefined
  }
  
  if (isEditMode.value && editingDishId.value) {
    const dishIndex = menuData.dishes.findIndex((d: any) => d.id.toString() === editingDishId.value)
    if (dishIndex !== -1) {
      menuData.dishes[dishIndex] = {
        ...menuData.dishes[dishIndex],
        ...dishData
      }
    }
    
    const savedDishes = localStorage.getItem('localDishes')
    const dishes = savedDishes ? JSON.parse(savedDishes) : []
    const localDishIndex = dishes.findIndex((d: any) => d.id.toString() === editingDishId.value)
    if (localDishIndex !== -1) {
      dishes[localDishIndex] = {
        ...dishes[localDishIndex],
        name: formData.name,
        price: parseFloat(formData.price) || 0,
        image: previewImage.value || '',
        desc: formData.desc,
        category: formData.category || '其他',
        nutrition: {
          calories: parseFloat(formData.calories) || 0,
          protein: parseFloat(formData.protein) || 0,
          fat: parseFloat(formData.fat) || 0,
          carbohydrate: parseFloat(formData.carbs) || 0
        },
        monthSales: parseInt(formData.monthSales) || 0
      }
      localStorage.setItem('localDishes', JSON.stringify(dishes))
    }
  } else {
    const newDish = {
      id: Date.now(),
      ...dishData
    }
    
    const newDishLocal = {
      id: Date.now(),
      name: formData.name,
      price: parseFloat(formData.price) || 0,
      image: previewImage.value || '',
      desc: formData.desc,
      category: formData.category || '其他',
      nutrition: {
        calories: parseFloat(formData.calories) || 0,
        protein: parseFloat(formData.protein) || 0,
        fat: parseFloat(formData.fat) || 0,
        carbohydrate: parseFloat(formData.carbs) || 0
      },
      monthSales: parseInt(formData.monthSales) || 0,
      status: 'inStock'
    }
    
    const savedDishes = localStorage.getItem('localDishes')
    const dishes = savedDishes ? JSON.parse(savedDishes) : []
    dishes.unshift(newDishLocal)
    localStorage.setItem('localDishes', JSON.stringify(dishes))
    
    menuData.dishes.push(newDish)
  }
  
  localStorage.setItem('menuData', JSON.stringify(menuData))
  localStorage.setItem('menuDataTime', '0')
  
  await new Promise(resolve => setTimeout(resolve, 500))
  
  router.push('/home')
}

// 处理取消
const goBack = () => {
  router.push('/home')
}

// 监听表单变化
watch(
  () => [formData.name, formData.price],
  () => {
    const nameValid = Boolean(formData.name && formData.name.trim() !== '')
    const priceNum = parseFloat(String(formData.price))
    const priceValid =
      formData.price !== null &&
      formData.price !== undefined &&
      formData.price !== '' &&
      !Number.isNaN(priceNum) &&
      priceNum >= 0
    isFormValid.value = nameValid && priceValid
  },
  { immediate: true }
)
</script>

<template>
  <div class="add-dish-container">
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
      <h1 class="title">{{ title }}</h1>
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
      
      <!-- 菜品图片 -->
      <div class="form-section animate-item" style="--delay: 1">
        <div class="section-label">菜品图片</div>
        <div class="upload-area" :class="{ 'has-image': previewImage }" @click="handleUpload">
          <!-- 图片预览 -->
          <div v-if="previewImage" class="image-preview">
            <img :src="previewImage" alt="菜品预览" class="preview-img">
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
            <span class="upload-text">点击上传菜品图片</span>
            <span class="upload-subtext">支持 JPG、PNG 格式</span>
          </div>
        </div>
      </div>

      <!-- 菜品名称 -->
      <div class="form-section animate-item" style="--delay: 2">
        <div class="section-label">菜品名称</div>
        <div class="input-wrapper">
          <input 
            type="text" 
            class="dish-input" 
            v-model="formData.name"
            placeholder="输入菜品名称..."
          >
          <div class="input-indicator"></div>
        </div>
      </div>

      <!-- 价格 -->
      <div class="form-section animate-item" style="--delay: 2.5">
        <div class="section-label">价格</div>
        <div class="input-wrapper">
          <div class="price-prefix">¥</div>
          <input 
            type="number" 
            class="dish-input price-input" 
            v-model="formData.price"
            placeholder="0.00"
            step="0.01"
            min="0"
          >
          <div class="input-indicator"></div>
        </div>
      </div>

      <!-- 分类选择 -->
      <div class="form-section animate-item" style="--delay: 3">
        <div class="section-label">分类</div>
        <div class="category-tags">
          <div 
            v-for="(category, index) in categoryOptions" 
            :key="category"
            class="category-tag"
            :class="{ active: formData.category === category }"
            :style="{ '--tag-delay': index * 0.1 + 's' }"
            @click="formData.category = category"
          >
            {{ category }}
          </div>
        </div>
      </div>

      <!-- 营养信息 -->
      <div class="form-section animate-item" style="--delay: 4.5">
        <div class="section-label">营养信息</div>
        <div class="nutrition-grid">
          <div class="nutrition-item">
            <label>热量</label>
            <div class="nutrition-input-wrapper">
              <input 
                type="number" 
                v-model="formData.calories"
                placeholder="0"
                min="0"
                class="nutrition-input"
              >
              <span class="nutrition-unit">kcal</span>
            </div>
          </div>
          <div class="nutrition-item">
            <label>蛋白质</label>
            <div class="nutrition-input-wrapper">
              <input 
                type="number" 
                v-model="formData.protein"
                placeholder="0"
                min="0"
                class="nutrition-input"
              >
              <span class="nutrition-unit">g</span>
            </div>
          </div>
          <div class="nutrition-item">
            <label>脂肪</label>
            <div class="nutrition-input-wrapper">
              <input 
                type="number" 
                v-model="formData.fat"
                placeholder="0"
                min="0"
                class="nutrition-input"
              >
              <span class="nutrition-unit">g</span>
            </div>
          </div>
          <div class="nutrition-item">
            <label>碳水</label>
            <div class="nutrition-input-wrapper">
              <input 
                type="number" 
                v-model="formData.carbs"
                placeholder="0"
                min="0"
                class="nutrition-input"
              >
              <span class="nutrition-unit">g</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 发布按钮 -->
      <div class="submit-section animate-item" style="--delay: 5.5">
        <button 
          class="submit-btn" 
          @click="handleSubmit"
          :class="{ active: isFormValid, submitting: isSubmitting }"
          :disabled="!isFormValid || isSubmitting"
        >
          <el-icon v-if="!isSubmitting" class="btn-icon"><Promotion /></el-icon>
          <el-icon v-else class="btn-icon loading-icon"><Check /></el-icon>
          <span v-if="!isSubmitting">{{ isEditMode ? '保存修改' : '添加菜品' }}</span>
          <span v-else>添加中...</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.add-dish-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #fafcfb 0%, #f5f9f7 50%, #f0f7f4 100%);
  color: #2d3748;
  position: relative;
  overflow-x: hidden;
  overflow-y: auto;
  box-sizing: border-box;
  padding-bottom: calc(68px + env(safe-area-inset-bottom)-5px);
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
  background: radial-gradient(circle, rgba(207, 167, 181, 0.05) 0%, rgba(207, 167, 181, 0) 70%);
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
  box-shadow: 0 4px 12px rgba(207, 167, 181, 0.2);
  background-color: #f8fafc;
}

.back-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(207, 167, 181, 0.1), transparent);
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
}

.content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  position: relative;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}

.section-label {
  font-size: 16px;
  font-weight: 700;
  color: #1a202c;
}

/* 上传区域 */
.upload-area {
  width: 100%;
  aspect-ratio: 4/3;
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
  background: radial-gradient(circle, rgba(207, 167, 181, 0.2) 0%, transparent 70%);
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
  border-color: #CFA7B5;
  background-color: #fef9fa;
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(207, 167, 181, 0.1);
}

.upload-area:hover .plus-icon {
  transform: scale(1.1) rotate(90deg);
  background-color: #CFA7B5;
  color: #ffffff;
  box-shadow: 0 8px 24px rgba(207, 167, 181, 0.3);
}

.upload-area:hover .upload-text {
  color: #CFA7B5;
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
  color: #CFA7B5;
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
  border: 2px solid #CFA7B5;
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
  color: #CFA7B5;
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
  display: flex;
  align-items: center;
}

.input-wrapper:focus-within, .textarea-wrapper:focus-within {
  background-color: #ffffff;
  border-color: #CFA7B5;
  box-shadow: 0 4px 12px rgba(207, 167, 181, 0.1);
  transform: translateY(-2px);
}

.input-indicator, .textarea-indicator {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 2px;
  width: 0;
  background: linear-gradient(90deg, #CFA7B5, #DFB5C1);
  transition: width 0.3s ease;
}

.input-wrapper:focus-within .input-indicator,
.textarea-wrapper:focus-within .textarea-indicator {
  width: 100%;
}

.price-prefix {
  font-size: 18px;
  font-weight: 600;
  color: #CFA7B5;
  padding-left: 16px;
}

.price-input {
  padding-left: 8px !important;
}

.input-suffix {
  padding-right: 16px;
  color: #94a3b8;
  font-size: 14px;
}

.dish-input {
  flex: 1;
  height: 56px;
  background: transparent;
  border: none;
  padding: 0 16px;
  font-size: 15px;
  color: #1a202c;
  outline: none;
  transition: all 0.3s ease;
}

.dish-textarea {
  width: 100%;
  min-height: 120px;
  background: transparent;
  border: none;
  padding: 16px;
  font-size: 15px;
  color: #1a202c;
  outline: none;
  resize: none;
  line-height: 1.6;
  transition: all 0.3s ease;
}

.dish-input::placeholder, .dish-textarea::placeholder {
  color: #cbd5e1;
  transition: all 0.3s ease;
}

.input-wrapper:focus-within .dish-input::placeholder,
.textarea-wrapper:focus-within .dish-textarea::placeholder {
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
  color: #CFA7B5;
}

/* 分类标签 */
.category-tags {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.category-tag {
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

.category-tag::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(207, 167, 181, 0.2), transparent);
  transition: 0.5s;
}

.category-tag:hover::before {
  left: 100%;
}

.category-tag:hover {
  color: #CFA7B5;
  border-color: #DFB5C1;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(207, 167, 181, 0.2);
}

.category-tag.active {
  background: linear-gradient(135deg, #DFB5C1, #CFA7B5);
  color: #ffffff;
  border-color: #CFA7B5;
  box-shadow: 0 4px 12px rgba(207, 167, 181, 0.3);
  font-weight: 600;
  transform: translateY(-2px);
}

/* 营养信息网格（minmax(0,1fr)+min-width:0 避免数字输入框撑破右侧列） */
.nutrition-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  width: 100%;
  box-sizing: border-box;
}

.nutrition-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.nutrition-item label {
  font-size: 13px;
  color: #64748b;
  font-weight: 500;
}

.nutrition-input-wrapper {
  display: flex;
  align-items: center;
  min-width: 0;
  width: 100%;
  background-color: #f8fafc;
  border-radius: 12px;
  padding: 4px;
  border: 1px solid transparent;
  transition: all 0.3s ease;
  box-sizing: border-box;
}

.nutrition-input-wrapper:focus-within {
  background-color: #ffffff;
  border-color: #CFA7B5;
}

.nutrition-input {
  flex: 1;
  min-width: 0;
  width: 100%;
  height: 44px;
  background: transparent;
  border: none;
  padding: 0 8px;
  font-size: 14px;
  color: #1a202c;
  outline: none;
  box-sizing: border-box;
  appearance: textfield;
  -moz-appearance: textfield;
}

.nutrition-input::-webkit-outer-spin-button,
.nutrition-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.nutrition-unit {
  flex-shrink: 0;
  font-size: 12px;
  color: #94a3b8;
  padding-right: 8px;
}

/* 发布按钮 */
.submit-section {
  margin-top: 20px;
  padding-bottom: 40px;
}

.submit-btn {
  width: 100%;
  height: 56px;
  background: linear-gradient(135deg, #CFA7B5 0%, #DFB5C1 100%);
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
  box-shadow: 0 4px 12px rgba(207, 167, 181, 0.2);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  opacity: 0.6;
}

.submit-btn.active {
  opacity: 1;
  box-shadow: 0 6px 16px rgba(207, 167, 181, 0.3);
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
  box-shadow: 0 8px 20px rgba(207, 167, 181, 0.4);
}

.submit-btn:active {
  transform: scale(0.98) translateY(0);
  box-shadow: 0 4px 12px rgba(207, 167, 181, 0.2);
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
  
  .dish-textarea {
    min-height: 100px;
  }
  
  .category-tags {
    gap: 8px;
  }
  
  .category-tag {
    padding: 6px 14px;
    font-size: 13px;
  }
  
  .nutrition-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
}
</style>