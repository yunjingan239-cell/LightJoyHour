<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="visible" class="modal-overlay" @click="closeModal">
        <div class="modal-content" @click.stop>
          <div class="modal-header">
            <span class="modal-title">餐桌点餐二维码</span>
            <button class="close-btn" @click="closeModal">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div class="modal-body">
            <div class="qr-content">
              <img 
                v-if="qrDataUrl" 
                :src="qrDataUrl" 
                class="qr-image"
                @error="handleImageError"
              />
              <div v-else class="qr-placeholder">
                二维码生成中...
              </div>
              <div class="qr-info">
                桌号：{{ tableInfo.tableNo }} | 扫码入座
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="download-btn" @click="downloadQR">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              下载二维码
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const visible = ref(false)
const tableInfo = ref({ id: '', tableNo: '' })
const qrDataUrl = ref('')

const generateQRUrl = (text: string, size: number = 240) => {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}`
}

const open = (row: any) => {
  tableInfo.value = { ...row }
  const url = `${window.location.origin}/#/checkout?tableId=${tableInfo.value.id}&tableNo=${tableInfo.value.tableNo}`
  qrDataUrl.value = generateQRUrl(url)
  visible.value = true
  document.body.style.overflow = 'hidden'
}

const closeModal = () => {
  visible.value = false
  document.body.style.overflow = ''
  setTimeout(() => {
    qrDataUrl.value = ''
    tableInfo.value = { id: '', tableNo: '' }
  }, 300)
}

const handleImageError = () => {
  qrDataUrl.value = ''
}

const downloadQR = async () => {
  if (!qrDataUrl.value) return alert('二维码未生成')
  try {
    const response = await fetch(qrDataUrl.value)
    const blob = await response.blob()
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `桌号_${tableInfo.value.tableNo}.png`
    a.click()
    URL.revokeObjectURL(a.href)
  } catch (err) {
    alert('下载失败，请重试')
  }
}

defineExpose({ open })
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 16px;
  backdrop-filter: blur(4px);
}

.modal-content {
  background: white;
  border-radius: 20px;
  width: 100%;
  max-width: 320px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.close-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: #f3f4f6;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #6b7280;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #e5e7eb;
  color: #374151;
}

.close-btn svg {
  width: 16px;
  height: 16px;
}

.modal-body {
  padding: 20px;
}

.qr-content {
  text-align: center;
}

.qr-image {
  width: 240px;
  height: 240px;
}

.qr-placeholder {
  width: 240px;
  height: 240px;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  border-radius: 12px;
  color: #9ca3af;
}

.qr-info {
  margin-top: 15px;
  font-size: 16px;
  color: #374151;
}

.modal-footer {
  padding: 0 20px 20px;
}

.download-btn {
  width: 100%;
  padding: 12px 24px;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
  transition: all 0.2s;
}

.download-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(59, 130, 246, 0.4);
}

.download-btn svg {
  width: 18px;
  height: 18px;
}

/* 动画 */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.95);
  opacity: 0;
}
</style>
