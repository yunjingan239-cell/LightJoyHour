<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElIcon, ElMessage } from 'element-plus'
import { Edit } from '@element-plus/icons-vue'
import BackIcon from '@/components/BackIcon.vue'

const router = useRouter()

// 用户信息
const userInfo = ref({
  nickname: 'Alex Chen',
  avatar: '',
  membership: '黑金会员',
  membershipEn: 'PREMIUM',
  phone: '13888888888',
  email: 'alexchen@example.com',
  bio: '热爱美食，喜欢探索新餐厅',
  gender: '女士',
  birthday: '1995-08-22',
  preferences: ['少盐', '免香菜'],
})

const loading = ref(true)
const error = ref('')

const editingField = ref('')
const tempValue = ref('')

const fileInput = ref<HTMLInputElement | null>(null)

// 触发选择本地相册/文件
const triggerFileInput = () => {
  fileInput.value?.click()
}

// 处理头像更换
const handleAvatarChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    const file = target.files[0]

    const reader = new FileReader()
    reader.onload = (e) => {
      if (e.target?.result) {
        userInfo.value.avatar = e.target.result as string
        saveToLocalStorage()
        ElMessage.success('头像更换成功')
      }
    }
    reader.readAsDataURL(file)
  }
  if (target) target.value = ''
}

// 开始编辑
const startEdit = (field: string, value: string) => {
  editingField.value = field
  tempValue.value = value

  nextTick(() => {
    const inputElement = document.querySelector('.edit-input, .edit-select, .edit-textarea') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    if (inputElement) {
      inputElement.focus()
      if ((inputElement as HTMLInputElement).type === 'text' || (inputElement as HTMLInputElement).type === 'email') {
        (inputElement as HTMLInputElement | HTMLTextAreaElement).select()
      }
    }
  })
}

// 完成编辑
const finishEdit = (field: string) => {
  const inputElement = document.querySelector(`.edit-input, .edit-select, .edit-textarea`) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

  const finalValue = tempValue.value?.trim()

  if (finalValue) {
    if (inputElement) {
      inputElement.classList.add('success')
      setTimeout(() => {
        inputElement.classList.remove('success')
      }, 800)
    }; (userInfo.value as any)[field] = finalValue
    // 持久化保存
    saveToLocalStorage()
    ElMessage.success('信息修改成功')

    editingField.value = ''
    tempValue.value = ''

  } else if (inputElement) {
    if (editingField.value === field) {
      inputElement.classList.add('error')
      setTimeout(() => {
        inputElement.classList.remove('error')
      }, 500)
      ElMessage.warning('内容不能为空')
    }
  }
}

// 取消编辑
const cancelEdit = () => {
  editingField.value = ''
  tempValue.value = ''
}

// 统一保存到 LocalStorage
const saveToLocalStorage = () => {
  const dataToSave = {
    nickname: userInfo.value.nickname,
    avatar: userInfo.value.avatar,
    email: userInfo.value.email,
    bio: userInfo.value.bio,
    gender: userInfo.value.gender,
    birthday: userInfo.value.birthday
  }
  localStorage.setItem('my_app_user_info', JSON.stringify(dataToSave))
  
  // 触发自定义事件，让同一页面下的其他组件感知变化
  window.dispatchEvent(new CustomEvent('user-info-updated', { detail: dataToSave }))
  
  // 同时也触发原生的 storage 事件（针对同域不同标签页）
  window.dispatchEvent(new StorageEvent('storage', {
    key: 'my_app_user_info',
    newValue: JSON.stringify(dataToSave)
  }))
}

// 从 mock 接口获取用户信息
const fetchUserInfo = async () => {
  try {
    loading.value = true
    error.value = ''

    // 先从本地存储加载已保存的头像
    const localAvatar = localStorage.getItem('my_app_user_info') 
      ? JSON.parse(localStorage.getItem('my_app_user_info') || '{}').avatar 
      : ''

    // 模拟网络请求延迟，让过渡动画更自然
    await new Promise(resolve => setTimeout(resolve, 400))

    const response = await fetch('https://mock.presstime.cn/mock/6959bac04f1762182ebc4c64/user', {
      cache: 'no-cache'
    })
    const data = await response.json()

    if (data.code === 200) {
      userInfo.value = {
        ...userInfo.value,
        nickname: data.data.nickname || userInfo.value.nickname,
        // 优先使用本地保存的头像，如果没有则使用远程头像
        avatar: localAvatar || data.data.avatar || userInfo.value.avatar,
        phone: data.data.phone || userInfo.value.phone,
        email: data.data.email || userInfo.value.email,
        bio: data.data.bio || userInfo.value.bio,
        gender: data.data.genderText || userInfo.value.gender,
        birthday: data.data.birthday || userInfo.value.birthday
      }
      saveToLocalStorage()
    } else {
      loadFromLocalStorage()
    }
  } catch (err) {
    loadFromLocalStorage()
  } finally {
    loading.value = false
  }
}

// 从 localStorage 加载用户信息
const loadFromLocalStorage = () => {
  const savedData = localStorage.getItem('my_app_user_info')
  if (savedData) {
    const parsed = JSON.parse(savedData)
    userInfo.value.nickname = parsed.nickname || userInfo.value.nickname
    userInfo.value.avatar = parsed.avatar || ''
    userInfo.value.email = parsed.email || userInfo.value.email
    userInfo.value.bio = parsed.bio || userInfo.value.bio
    userInfo.value.gender = parsed.gender || userInfo.value.gender
    userInfo.value.birthday = parsed.birthday || userInfo.value.birthday
  }
}

onMounted(() => {
  fetchUserInfo()
})

const goBack = () => router.back()

const maskPhone = (phone: string) => {
  if (phone.length === 11) {
    return phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1 **** $3')
  }
  return phone
}
</script>

<template>
  <div class="profile-edit-page">
    <div class="header">
      <div class="back-btn" @click="goBack">
        <BackIcon style="color: #ffffff" />
      </div>
      <h1 class="title">个人资料修改</h1>
      <div class="header-right-placeholder"></div>
    </div>

    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <div class="loading-text">加载中...</div>
    </div>

    <div v-else-if="error" class="error-container">
      <div class="error-icon">⚠️</div>
      <div class="error-text">{{ error }}</div>
      <button class="retry-btn" @click="fetchUserInfo">重试</button>
    </div>

    <transition name="slide-up-fade" appear>
      <div v-if="!loading && !error" class="content-wrapper">

        <div class="user-info-section">
          <input type="file" ref="fileInput" accept="image/*" style="display: none" @change="handleAvatarChange" />

          <div class="avatar-wrapper" @click="triggerFileInput" title="点击更换头像">
            <div class="user-avatar">
              <img :src="userInfo.avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'"
                alt="头像" class="avatar-img" />
            </div>
            <div class="edit-avatar-icon">
              <ElIcon>
                <Edit />
              </ElIcon>
            </div>
          </div>

          <div class="user-name">{{ userInfo.nickname }}</div>
          <div class="tip-text">点击下方条目可修改信息</div>
        </div>

        <div class="info-list">
          <div class="info-item">
            <span class="item-label">个人昵称</span>
            <div class="item-value" @click="startEdit('nickname', userInfo.nickname)">
              <input v-if="editingField === 'nickname'" v-model="tempValue" @blur="finishEdit('nickname')"
                @keyup.enter="finishEdit('nickname')" @keyup.esc="cancelEdit" class="edit-input" />
              <span v-else>{{ userInfo.nickname }}</span>
            </div>
          </div>

          <div class="info-item">
            <span class="item-label">手机号码</span>
            <div class="item-value">
              <span class="phone-text">{{ maskPhone(userInfo.phone) }}</span>
              <span class="verify-tag">已验证</span>
            </div>
          </div>

          <div class="info-item">
            <span class="item-label">性别</span>
            <div class="item-value" @click="startEdit('gender', userInfo.gender)">
              <select v-if="editingField === 'gender'" v-model="tempValue" @blur="finishEdit('gender')"
                @change="finishEdit('gender')" class="edit-select">
                <option value="男士">男士</option>
                <option value="女士">女士</option>
              </select>
              <span v-else>{{ userInfo.gender }}</span>
            </div>
          </div>

          <div class="info-item">
            <span class="item-label">生日</span>
            <div class="item-value" @click="startEdit('birthday', userInfo.birthday)">
              <input v-if="editingField === 'birthday'" type="date" v-model="tempValue" @blur="finishEdit('birthday')"
                @keyup.enter="finishEdit('birthday')" @keyup.esc="cancelEdit" class="edit-input" />
              <span v-else>{{ userInfo.birthday }}</span>
            </div>
          </div>

          <div class="info-item">
            <span class="item-label">电子邮箱</span>
            <div class="item-value" @click="startEdit('email', userInfo.email)">
              <input v-if="editingField === 'email'" type="email" v-model="tempValue" @blur="finishEdit('email')"
                @keyup.enter="finishEdit('email')" @keyup.esc="cancelEdit" class="edit-input" />
              <span v-else>{{ userInfo.email }}</span>
            </div>
          </div>

          <div class="info-item">
            <span class="item-label">个人简介</span>
            <div class="item-value" @click="startEdit('bio', userInfo.bio)">
              <textarea v-if="editingField === 'bio'" v-model="tempValue" @blur="finishEdit('bio')"
                @keyup.enter="finishEdit('bio')" @keyup.esc="cancelEdit" class="edit-textarea" rows="2" />
              <span v-else>{{ userInfo.bio }}</span>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
/* ====== 核心新增：从下到上淡入过渡动画 ====== */
.slide-up-fade-enter-active {
  transition: all 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.slide-up-fade-enter-from {
  opacity: 0;
  transform: translateY(30px);
}

.slide-up-fade-enter-to {
  opacity: 1;
  transform: translateY(0);
}

.profile-edit-page {
  min-height: 100vh;
  background-color: #F4F9F7;
}

/* ====== 高级渐变顶部导航 ====== */
.header {
  position: sticky;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
  padding: 0 16px;
  background: linear-gradient(135deg, #A3CDBB 0%, #B4E6CF 100%);
  z-index: 10;
  box-shadow: 0 4px 12px rgba(163, 205, 187, 0.2);
}

.back-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
}

.back-btn:active {
  transform: scale(0.85);
  background-color: rgba(255, 255, 255, 0.4);
}

.title {
  flex: 1;
  text-align: center;
  font-size: 19px;
  font-weight: 700;
  color: #ffffff;
  margin: 0;
  letter-spacing: 1px;
}

.header-right-placeholder {
  width: 36px;
}

/* ====== 主体内容容器 ====== */
.content-wrapper {
  padding: 16px;
  padding-bottom: 40px;
}

/* ====== 卡片化用户头像区域 ====== */
.user-info-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30px 0 20px;
  background-color: #ffffff;
  border-radius: 20px;
  box-shadow: 0 4px 15px rgba(163, 205, 187, 0.08);
  margin-bottom: 16px;
}

.avatar-wrapper {
  position: relative;
  margin-bottom: 16px;
  cursor: pointer;
  transition: transform 0.2s;
}

.avatar-wrapper:active {
  transform: scale(0.95);
}

.user-avatar {
  width: 84px;
  height: 84px;
  border-radius: 50%;
  border: 4px solid #F4F9F7;
  box-shadow: 0 6px 16px rgba(163, 205, 187, 0.2);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fff;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.edit-avatar-icon {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 28px;
  height: 28px;
  background-color: #7FB8A3;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #ffffff;
  box-shadow: 0 2px 6px rgba(127, 184, 163, 0.3);
}

.edit-avatar-icon :deep(.el-icon) {
  font-size: 14px;
  color: #ffffff;
}

.user-name {
  font-size: 18px;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 4px;
}

.tip-text {
  font-size: 12px;
  color: #94a3b8;
  margin-top: 4px;
}

/* ====== 卡片化信息列表 ====== */
.info-list {
  background-color: #ffffff;
  border-radius: 20px;
  box-shadow: 0 4px 15px rgba(163, 205, 187, 0.08);
  padding: 0;
  overflow: hidden;
}

.info-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 20px;
  border-bottom: 1px solid #f1f5f9;
  transition: background-color 0.2s ease;
}

.info-item:last-child {
  border-bottom: none;
}

.item-label {
  font-size: 15px;
  color: #2d3748;
  font-weight: 600;
}

.item-value {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #64748b;
  font-weight: 500;
  cursor: pointer;
  padding: 6px 10px;
  border-radius: 8px;
  transition: all 0.2s ease;
  position: relative;
  text-align: right;
  min-width: 100px;
  justify-content: flex-end;
}

.item-value:hover {
  background-color: #F4F9F7;
}

/* 当正在编辑时取消 hover 背景 */
.item-value:has(.edit-input),
.item-value:has(.edit-select),
.item-value:has(.edit-textarea) {
  padding: 0;
  cursor: default;
  background-color: transparent;
  min-width: 180px;
}

.phone-text {
  color: #64748b;
  font-weight: 500;
}

.verify-tag {
  padding: 3px 8px;
  background-color: #e6f4ed;
  color: #34A853;
  font-size: 11px;
  border-radius: 6px;
  font-weight: 700;
}

/* ====== 炫酷编辑输入框 (温柔豆沙粉配色) ====== */
.edit-input,
.edit-select,
.edit-textarea {
  border: 2px solid transparent;
  border-radius: 12px;
  padding: 10px 14px;
  font-size: 14px;
  color: #2c3e50;
  background-color: #FAF2F2;
  outline: none;
  width: 100%;
  box-sizing: border-box;
  font-weight: 500;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow:
    0 2px 8px rgba(184, 139, 141, 0.08),
    0 1px 3px rgba(0, 0, 0, 0.05),
    inset 0 1px 2px rgba(255, 255, 255, 0.8);
  position: relative;
  text-align: right;
}

.edit-input::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: 12px;
  padding: 2px;
  background: linear-gradient(135deg, #D9A7A9, #B88B8D);
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: subtract;
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}

.edit-select {
  cursor: pointer;
  -webkit-appearance: none;
  appearance: none;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23B88B8D' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6,9 12,15 18,9'%3e%3c/polyline%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 8px center;
  background-size: 16px;
  padding-right: 30px;
  direction: rtl;
}

.edit-textarea {
  resize: vertical;
  font-family: inherit;
  line-height: 1.5;
  min-height: 60px;
}

.edit-input:hover,
.edit-select:hover,
.edit-textarea:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(184, 139, 141, 0.12);
}

.edit-input:focus,
.edit-select:focus,
.edit-textarea:focus {
  border-color: transparent;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(184, 139, 141, 0.2);
  animation: editPulsePink 0.4s ease-out;
}

.edit-input:focus::before {
  opacity: 1;
}

.edit-input::placeholder,
.edit-textarea::placeholder {
  color: rgba(184, 139, 141, 0.6);
  font-weight: 400;
}

@keyframes editPulsePink {
  0% {
    box-shadow: 0 2px 8px rgba(184, 139, 141, 0.08);
  }

  50% {
    box-shadow: 0 0 0 4px rgba(184, 139, 141, 0.15);
  }

  100% {
    box-shadow: 0 6px 16px rgba(184, 139, 141, 0.2);
  }
}

.edit-input.success,
.edit-select.success,
.edit-textarea.success {
  border-color: rgba(184, 139, 141, 0.6);
  box-shadow: 0 4px 12px rgba(184, 139, 141, 0.25);
}

.edit-input.error,
.edit-select.error,
.edit-textarea.error {
  border-color: rgba(220, 53, 69, 0.5);
  box-shadow: 0 4px 12px rgba(220, 53, 69, 0.2);
  animation: shake 0.5s ease-in-out;
}

@keyframes shake {

  0%,
  100% {
    transform: translateX(0);
  }

  25% {
    transform: translateX(-4px);
  }

  75% {
    transform: translateX(4px);
  }
}

/* ====== 加载与异常状态 ====== */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  padding: 40px 20px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(127, 184, 163, 0.3);
  border-radius: 50%;
  border-top-color: #7FB8A3;
  animation: spin 1s ease-in-out infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-text {
  font-size: 14px;
  color: #928DA8;
  font-weight: 500;
}

.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  padding: 40px 20px;
  text-align: center;
}

.error-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.error-text {
  font-size: 15px;
  color: #B88B8D;
  margin-bottom: 24px;
  line-height: 1.5;
  max-width: 300px;
}

.retry-btn {
  padding: 12px 28px;
  background-color: #A3CDBB;
  color: #ffffff;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 4px 12px rgba(163, 205, 187, 0.3);
}

.retry-btn:active {
  transform: scale(0.95);
}
</style>