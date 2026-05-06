<template>
  <div class="table-manage-page">
    <!-- 页面内容 -->
    <div class="page-content">
      <!-- 页面头部 -->
      <div class="page-header animate-item" style="--delay: 0">
          <div class="header-left">
            <h1 class="page-title">餐桌管理</h1>
            <p class="page-desc">管理餐厅所有桌位信息</p>
          </div>
          <button class="add-btn" @click="openAddDialog">
            <el-icon>
              <Plus />
            </el-icon>
            <span>新增餐桌</span>
          </button>
        </div>

        <!-- 统计卡片 -->
        <div class="stats-row">
          <div class="stat-card animate-item" style="--delay: 1">
            <div class="stat-icon total">
              <el-icon>
                <Coffee />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ tableList.length }}</div>
              <div class="stat-label">总桌数</div>
            </div>
          </div>
          <div class="stat-card animate-item" style="--delay: 2">
            <div class="stat-icon available">
              <el-icon>
                <Coffee />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ availableCount }}</div>
              <div class="stat-label">空闲</div>
            </div>
          </div>
          <div class="stat-card animate-item" style="--delay: 3">
            <div class="stat-icon busy">
              <el-icon>
                <Coffee />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ busyCount }}</div>
              <div class="stat-label">用餐中</div>
            </div>
          </div>
        </div>

        <!-- 卡片列表 -->
        <div class="card-list">
          <div class="card animate-item" :style="{ '--delay': 4 + index }" v-for="(row, index) in tableList" :key="row.id" :class="{ active: activeCardId === row.id }"
            @click="toggleCard(row.id)">
            <!-- 卡片主体 -->
            <div class="card-inner">
          <!-- 左侧图标区域 -->
          <div class="card-icon-wrapper" :class="row.status === '空闲' ? 'available' : 'busy'">
            <div class="card-icon">
              <el-icon>
                <Coffee />
              </el-icon>
            </div>
            <div class="status-dot" :class="row.status === '空闲' ? 'online' : 'offline'"></div>
          </div>

          <!-- 中间信息区域 -->
          <div class="card-content">
            <div class="card-title">
              <span class="table-prefix">桌号</span>
              <span class="table-number">{{ row.tableNo }}</span>
            </div>
            <div class="card-position">{{ row.position || '未设置位置' }}</div>
            <div class="card-status">
              <span class="status-badge" :class="row.status === '空闲' ? 'success' : 'warning'">
                {{ row.status }}
              </span>
            </div>
          </div>

          <!-- 右侧箭头 -->
          <div class="card-arrow" :class="{ expanded: activeCardId === row.id }">
            <span class="arrow-icon">▼</span>
          </div>
        </div>

        <!-- 展开的操作按钮 -->
        <transition name="expand">
          <div class="card-actions" v-if="activeCardId === row.id">
            <button class="action-item edit" @click.stop="openEditDialog(row)">
              <el-icon>
                <Edit />
              </el-icon>
              <span>编辑</span>
            </button>
            <button class="action-item delete" @click.stop="handleDelete(row.id)">
              <el-icon>
                <Delete />
              </el-icon>
              <span>删除</span>
            </button>
            <button class="action-item qr" @click.stop="openQRCode(row)">
              <el-icon>
                <Camera />
              </el-icon>
              <span>二维码</span>
            </button>
          </div>
        </transition>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="tableList.length === 0" class="empty-state animate-item" style="--delay: 1">
      <div class="empty-icon">
        <el-icon>
          <Coffee />
        </el-icon>
      </div>
      <p class="empty-text">暂无餐桌信息</p>
      <button class="empty-btn" @click="openAddDialog">
        立即添加
      </button>
    </div>

    <!-- 弹窗 -->
    <el-dialog v-model="dialogVisible" width="90%" class="table-dialog" :show-close="false">
      <template #header>
        <div class="dialog-header" :class="{ 'edit-header': form.id, 'add-header': !form.id }">
          <div class="dialog-icon" :class="{ 'edit-icon': form.id, 'add-icon': !form.id }">
            <el-icon>
              <Edit v-if="form.id" />
              <Plus v-else />
            </el-icon>
          </div>
          <div class="dialog-title-area">
            <h2 class="dialog-title">{{ form.id ? '编辑餐桌' : '新增餐桌' }}</h2>
            <p class="dialog-subtitle">{{ form.id ? '修改桌位信息' : '创建新的桌位' }}</p>
          </div>
          <button class="dialog-close" @click="dialogVisible = false">
            ×
          </button>
        </div>
      </template>

      <div class="form-wrapper">
        <div class="form-group">
          <label class="form-label">
            <span class="label-text">桌号</span>
            <span class="required-mark">*</span>
          </label>
          <div class="input-wrapper">
            <el-icon class="input-icon">
              <Edit />
            </el-icon>
            <el-input v-model="form.tableNo" placeholder="请输入桌号，如：A01" class="custom-input" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">
            <span class="label-text">位置</span>
          </label>
          <div class="input-wrapper">
            <el-icon class="input-icon">
              <Camera />
            </el-icon>
            <el-select v-model="form.position" placeholder="请选择桌位位置" class="custom-select">
              <el-option label="靠窗位" value="靠窗位" />
              <el-option label="安静角落" value="安静角落" />
              <el-option label="多人圆桌" value="多人圆桌" />
              <el-option label="吧台式" value="吧台式" />
              <el-option label="大厅" value="大厅" />
              <el-option label="包厢" value="包厢" />
            </el-select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">
            <span class="label-text">状态</span>
          </label>
          <div class="status-selector">
            <button 
              class="status-option available" 
              :class="{ active: form.status === '空闲' }"
              @click="form.status = '空闲'"
            >
              <span class="option-dot"></span>
              <span>空闲</span>
            </button>
            <button 
              class="status-option busy" 
              :class="{ active: form.status === '用餐中' }"
              @click="form.status = '用餐中'"
            >
              <span class="option-dot"></span>
              <span>用餐中</span>
            </button>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="dialog-actions">
          <button class="btn-secondary" @click="dialogVisible = false">
            取消
          </button>
          <button class="btn-primary" @click="submitForm">
            <el-icon>
              <Check />
            </el-icon>
            {{ form.id ? '保存修改' : '确认添加' }}
          </button>
        </div>
      </template>
    </el-dialog>

    <TableQRCode ref="qrCodeRef" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { Coffee, Plus, Edit, Check, Delete, Camera } from '@element-plus/icons-vue'
import TableQRCode from './TableQRCode.vue'
import { ElMessage, ElMessageBox } from 'element-plus'

interface TableItem {
  id: number
  tableNo: string
  position: string
  status: string
}

const tableList = ref<TableItem[]>([])
const dialogVisible = ref(false)
const form = ref({
  id: undefined as number | undefined,
  tableNo: '',
  position: '',
  status: '空闲'
})
const qrCodeRef = ref<any>(null)
const activeCardId = ref<number | null>(null)

// 统计数据
const availableCount = computed(() => tableList.value.filter(t => t.status === '空闲').length)
const busyCount = computed(() => tableList.value.filter(t => t.status === '用餐中').length)

const toggleCard = (id: number) => {
  activeCardId.value = activeCardId.value === id ? null : id
}

onMounted(() => {
  tableList.value = [
    { id: 1, tableNo: 'A01', position: '靠窗位', status: '空闲' },
    { id: 2, tableNo: 'A02', position: '大厅', status: '用餐中' },
    { id: 3, tableNo: 'A03', position: '包厢', status: '空闲' },
    { id: 4, tableNo: 'B01', position: '安静角落', status: '空闲' },
    { id: 5, tableNo: 'B02', position: '吧台式', status: '用餐中' },
    { id: 6, tableNo: 'C01', position: '多人圆桌', status: '空闲' }
  ]
})

const openQRCode = (row: TableItem) => {
  qrCodeRef.value?.open(row)
}

const openAddDialog = () => {
  form.value = { id: undefined, tableNo: '', position: '', status: '空闲' }
  dialogVisible.value = true
}

const openEditDialog = (row: TableItem) => {
  form.value = { ...row }
  dialogVisible.value = true
}

const submitForm = () => {
  if (!form.value.tableNo) {
    ElMessage.error('桌号不能为空')
    return
  }

  if (form.value.id) {
    const index = tableList.value.findIndex(x => x.id === form.value.id)
    if (index !== -1) {
      tableList.value[index] = form.value as TableItem
      ElMessage.success('修改成功')
    }
  } else {
    tableList.value.push({
      id: Date.now(),
      tableNo: form.value.tableNo,
      position: form.value.position,
      status: form.value.status
    })
    ElMessage.success('添加成功')
  }
  dialogVisible.value = false
}

const handleDelete = async (id: number) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这个餐桌吗？',
      '删除确认',
      {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        confirmButtonClass: 'custom-delete-btn',
        cancelButtonClass: 'custom-cancel-btn',
        customClass: 'custom-message-box'
      }
    )
    
    tableList.value = tableList.value.filter(x => x.id !== id)
    activeCardId.value = null
    ElMessage.success('删除成功')
  } catch {
    // 用户取消删除
  }
}
</script>

<style>
/* 全局样式 - 移除消息框红色渐变 */
.el-message-box__wrapper .el-message-box--error {
  background: white !important;
}

.el-message-box__wrapper .el-message-box--error .el-message-box__header {
  background: #f8fafc !important;
  background-image: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%) !important;
  background-color: #f8fafc !important;
}

.el-message-box__wrapper .el-message-box--error .el-message-box__btns {
  background: #f8fafc !important;
}

.el-message-box__wrapper .el-message-box--error .el-message-box__btns .el-button--danger {
  background: white !important;
  background-image: none !important;
  border: 2px solid #68A08C !important;
  color: #68A08C !important;
  box-shadow: none !important;
}

.el-message-box__wrapper .el-message-box--error .el-message-box__btns .el-button--danger:hover {
  background: #f0f8f5 !important;
}

/* 强制覆盖内联样式 */
.el-message-box__header[style] {
  background: #f8fafc !important;
  background-image: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%) !important;
  background-color: #f8fafc !important;
}

/* 移除图标背景 */
*[class*="el-message-box__wrapper"] *[class*="el-message-box--error"] *[class*="el-icon"] {
  background: none !important;
}
</style>

<style scoped>
/* 整体容器 */
.table-manage-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #fdf2f8 0%, #fce7f3 50%, #fcf2f7 100%);
  padding: 20px 16px;
}

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.header-left {
  flex: 1;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
}

.page-desc {
  margin: 4px 0 0;
  font-size: 14px;
  color: #6b7280;
}

/* 新增按钮 */
.add-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 20px;
  background: linear-gradient(135deg, #d472b5 0%, #b76ecc 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  box-shadow: 0 4px 14px rgba(212, 114, 181, 0.3);
  cursor: pointer;
  transition: all 0.3s ease;
}

.add-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(212, 114, 181, 0.4);
}

/* 统计卡片行 */
.stats-row {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 20px 12px;
  background: white;
  border-radius: 20px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.stat-icon.total {
  background: linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%);
  color: #d472b5;
}

.stat-icon.available {
  background: linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%);
  color: #d472b5;
}

.stat-icon.busy {
  background: linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%);
  color: #d472b5;
}

.stat-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
}

.stat-label {
  font-size: 13px;
  color: #9ca3af;
}

/* 卡片列表 */
.card-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 卡片样式 */
.card {
  background: white;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  transition: box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  will-change: box-shadow, transform;
  transform-style: preserve-3d;
  backface-visibility: hidden;
}

.card:hover {
  box-shadow: 0 12px 32px rgba(212, 114, 181, 0.12);
  transform: translateY(-2px);
}

.card.active {
  box-shadow: 0 14px 40px rgba(212, 114, 181, 0.18);
}

/* 卡片内部 */
.card-inner {
  display: flex;
  align-items: center;
  padding: 20px;
  gap: 16px;
  cursor: pointer;
}

/* 图标区域 */
.card-icon-wrapper {
  position: relative;
}

.card-icon {
  width: 56px;
  height: 56px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  transition: all 0.3s ease;
}

.card-icon-wrapper.available .card-icon {
  background: linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%);
  color: #d472b5;
}

.card-icon-wrapper.busy .card-icon {
  background: linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%);
  color: #d472b5;
}

.status-dot {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 3px solid white;
}

.status-dot.online {
  background: #d472b5;
}

.status-dot.offline {
  background: #d472b5;
}

/* 内容区域 */
.card-content {
  flex: 1;
  min-width: 0;
}

.card-title {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 6px;
}

.table-prefix {
  font-size: 14px;
  color: #9ca3af;
}

.table-number {
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;
}

.card-position {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 8px;
}

.card-status {
  display: inline-block;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.status-badge.success {
  background: #fce7f3;
  color: #d472b5;
}

.status-badge.warning {
  background: #fce7f3;
  color: #d472b5;
}

/* 箭头 */
.card-arrow {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9ca3af;
  font-size: 12px;
  transition: all 0.3s ease;
}

.card-arrow.expanded {
  background: #fce7f3;
  color: #d472b5;
  transform: rotate(180deg);
}

/* 操作按钮区域 */
.card-actions {
  display: flex;
  gap: 12px;
  padding: 20px;
  border-top: 1px solid #f0f0f0;
  background: linear-gradient(180deg, #fafafa 0%, #f5f5f5 100%);
}

.action-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px 16px;
  border-radius: 16px;
  font-size: 14px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.action-item.edit {
  background: linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%);
  color: #d472b5;
}

.action-item.edit:hover {
  background: linear-gradient(135deg, #fbcfe8 0%, #f9a8d4 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(212, 114, 181, 0.3);
}

.action-item.delete {
  background: linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%);
  color: #d472b5;
}

.action-item.delete:hover {
  background: linear-gradient(135deg, #fbcfe8 0%, #f9a8d4 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(212, 114, 181, 0.3);
}

.action-item.qr {
  background: linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%);
  color: #d472b5;
}

.action-item.qr:hover {
  background: linear-gradient(135deg, #fbcfe8 0%, #f9a8d4 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(212, 114, 181, 0.3);
}

/* 展开动画 */
.expand-enter-active,
.expand-leave-active {
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  will-change: max-height, opacity;
}

.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  max-height: 0;
  transform: scaleY(0.95);
}

.expand-enter-to,
.expand-leave-from {
  opacity: 1;
  max-height: 100px;
  transform: scaleY(1);
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
}

.empty-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9ca3af;
  font-size: 36px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 16px;
  color: #6b7280;
  margin-bottom: 20px;
}

.empty-btn {
  padding: 12px 32px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

/* 弹窗样式 */
.table-dialog {
  display: flex;
  align-items: center;
  justify-content: center;
}

.table-dialog :deep(.el-dialog) {
  border-radius: 24px;
  margin: 16px;
  overflow: hidden;
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.22), 0 0 0 1px rgba(0, 0, 0, 0.04);
  border: none;
  max-width: 440px;
  width: calc(100% - 32px) !important;
}

@media (min-width: 768px) {
  .table-dialog :deep(.el-dialog) {
    max-width: 480px;
    border-radius: 32px;
    margin: 16px auto;
  }
}

/* 弹窗头部 - 颜色更淡 */
.dialog-header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: linear-gradient(135deg, #f8fdfa 0%, #f4fbf7 50%, #f0f9f3 100%);
  position: relative;
  overflow: hidden;
}

.dialog-header::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -20%;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.4);
  filter: blur(20px);
}

@media (min-width: 768px) {
  .dialog-header {
    gap: 20px;
    padding: 28px;
  }
  
  .dialog-header::before {
    width: 150px;
    height: 150px;
  }
}

.add-header {
  background: linear-gradient(135deg, #faf9fe 0%, #f6f4fb 50%, #f2f0f9 100%);
}

.edit-header {
  background: linear-gradient(135deg, #fefcf5 0%, #fdf8ed 50%, #faf3df 100%);
}

.dialog-icon {
  width: 48px;
  height: 48px;
  border-radius: 18px;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  flex-shrink: 0;
}

@media (min-width: 768px) {
  .dialog-icon {
    width: 56px;
    height: 56px;
    border-radius: 22px;
    font-size: 26px;
  }
}

.add-icon {
  background: linear-gradient(135deg, #a5b4fc 0%, #818cf8 100%);
  color: white;
  box-shadow: 0 4px 16px rgba(129, 140, 248, 0.3);
}

.edit-icon {
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  color: white;
  box-shadow: 0 4px 16px rgba(251, 191, 36, 0.3);
}

.dialog-header:hover .dialog-icon {
  transform: scale(1.08);
}

.dialog-title-area {
  flex: 1;
  min-width: 0;
}

.dialog-title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.3px;
}

@media (min-width: 768px) {
  .dialog-title {
    font-size: 22px;
  }
}

.dialog-subtitle {
  margin: 4px 0 0;
  font-size: 13px;
  color: #6b7280;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (min-width: 768px) {
  .dialog-subtitle {
    margin: 6px 0 0;
    font-size: 14px;
  }
}

.dialog-close {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.9);
  color: #6b7280;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  flex-shrink: 0;
}

@media (min-width: 768px) {
  .dialog-close {
    width: 40px;
    height: 40px;
    font-size: 22px;
  }
}

.dialog-close:hover {
  background: white;
  color: #10b981;
  transform: rotate(90deg) scale(1.1);
  box-shadow: 0 4px 14px rgba(16, 185, 129, 0.2);
}

/* 表单区域 */
.form-wrapper {
  padding: 20px;
  position: relative;
  overflow: hidden;
}

.form-wrapper::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -20%;
  width: 200px;
  height: 200px;
  background: radial-gradient(circle, rgba(245, 158, 11, 0.15) 0%, transparent 70%);
  border-radius: 50%;
  pointer-events: none;
}

.form-wrapper::after {
  content: '';
  position: absolute;
  bottom: -30%;
  left: -10%;
  width: 150px;
  height: 150px;
  background: radial-gradient(circle, rgba(245, 158, 11, 0.1) 0%, transparent 70%);
  border-radius: 50%;
  pointer-events: none;
}

@media (min-width: 768px) {
  .form-wrapper {
    padding: 24px;
  }
  
  .form-wrapper::before {
    width: 250px;
    height: 250px;
  }
  
  .form-wrapper::after {
    width: 180px;
    height: 180px;
  }
}

.form-group {
  margin-bottom: 16px;
}

.form-group:last-child {
  margin-bottom: 0;
}

@media (min-width: 768px) {
  .form-group {
    margin-bottom: 20px;
  }
}

.form-label {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
}

@media (min-width: 768px) {
  .form-label {
    margin-bottom: 12px;
  }
}

.label-text {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  position: relative;
  padding-left: 10px;
}

.label-text::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 14px;
  background: linear-gradient(180deg, #7FB8A3, #C1E8D8);
  border-radius: 2px;
}

.required-mark {
  color: #ef4444;
  font-weight: 700;
  font-size: 15px;
}

/* 输入框包装 */
.input-wrapper {
  display: flex;
  align-items: center;
  background-color: #f8faf9;
  border-radius: 10px;
  padding: 12px 14px;
  border: 1px solid #e4ece8;
  transition: all 0.2s ease;
  min-height: 46px;
}

@media (min-width: 768px) {
  .input-wrapper {
    border-radius: 10px;
    padding: 12px 14px;
    min-height: 46px;
  }
}

.input-wrapper:hover {
  border-color: #7FB8A3;
}

.input-wrapper:focus-within {
  border-color: #7FB8A3;
  background-color: white;
  box-shadow: 0 0 0 3px rgba(127, 184, 163, 0.15);
}

.input-icon {
  color: #a0b4ad;
  font-size: 17px;
  margin-right: 12px;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

@media (min-width: 768px) {
  .input-icon {
    font-size: 17px;
    margin-right: 12px;
  }
}

.input-wrapper:focus-within .input-icon {
  color: #7FB8A3;
}

/* 自定义输入框 */
.custom-input :deep(.el-input__wrapper),
.custom-select :deep(.el-select__wrapper) {
  background-color: #f8faf9 !important;
  box-shadow: none !important;
  border: 1px solid #e4ece8 !important;
  border-radius: 10px !important;
  padding: 12px 14px !important;
  transition: all 0.2s ease;
  min-height: 46px !important;
}

.custom-input :deep(.el-input__wrapper:hover),
.custom-select :deep(.el-select__wrapper:hover) {
  border-color: #7FB8A3 !important;
}

.custom-input :deep(.el-input__wrapper.is-focus),
.custom-select :deep(.el-select__wrapper.is-focused) {
  border-color: #7FB8A3 !important;
  background-color: white !important;
  box-shadow: 0 0 0 3px rgba(127, 184, 163, 0.15) !important;
}

.custom-input :deep(.el-input__inner) {
  color: #4a5568;
  font-size: 15px;
}

.custom-select :deep(.el-input__inner) {
  color: #4a5568;
  font-size: 15px;
}

.custom-input :deep(.el-input__placeholder),
.custom-select :deep(.el-select__placeholder) {
  color: #a0b4ad !important;
  font-size: 14px;
}

.custom-select :deep(.el-input__suffix) {
  color: #a0b4ad;
  transition: color 0.2s ease;
}

.custom-select:focus-within :deep(.el-input__suffix) {
  color: #7FB8A3;
}

.custom-select :deep(.el-select-dropdown) {
  border-radius: 10px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  border: 1px solid #e4ece8;
  padding: 8px 0;
  margin-top: 4px;
  overflow: hidden;
  background: white;
}

.custom-select :deep(.el-select-dropdown__item) {
  padding: 12px 16px;
  font-size: 14px;
  color: #4a5568;
  transition: all 0.2s ease;
}

.custom-select :deep(.el-select-dropdown__item:hover) {
  background: #f0f8f5;
  color: #68A08C;
}

.custom-select :deep(.el-select-dropdown__item.hover) {
  background: #f0f8f5;
  color: #68A08C;
}

.custom-select :deep(.el-select-dropdown__item.selected) {
  color: #7FB8A3;
  font-weight: 600;
}

/* 弹窗底部按钮 - 颜色更淡 */
.dialog-actions {
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  background: linear-gradient(180deg, #fcfcfc 0%, #f8f8f8 100%);
  border-top: 1px solid #f3f3f3;
}

@media (min-width: 768px) {
  .dialog-actions {
    gap: 16px;
    padding: 24px;
  }
}

.btn-secondary,
.btn-primary {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 14px 20px;
  border-radius: 16px;
  font-size: 14px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}

@media (min-width: 768px) {
  .btn-secondary,
  .btn-primary {
    gap: 8px;
    padding: 16px 28px;
    border-radius: 18px;
    font-size: 15px;
  }
}

.btn-secondary {
  background: #fafbfc;
  color: #6b7280;
  border: 2px solid #e8eaed;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
}

.btn-secondary:hover {
  background: #f5f7f8;
  border-color: #d8dde3;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.06);
  transform: translateY(-1px);
}

.btn-primary {
  background: linear-gradient(135deg, #b4bcf0 0%, #9ca3f0 100%);
  color: white;
  box-shadow: 0 3px 12px rgba(180, 188, 240, 0.35);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(99, 102, 241, 0.5);
}

.btn-primary:active {
  transform: translateY(0);
  box-shadow: 0 4px 14px rgba(99, 102, 241, 0.4);
}

.edit-header + .form-wrapper + .dialog-actions .btn-primary {
  background: linear-gradient(135deg, #fcd34d 0%, #f59e0b 100%);
  box-shadow: 0 3px 12px rgba(252, 211, 77, 0.35);
}

.edit-header + .form-wrapper + .dialog-actions .btn-primary:hover {
  box-shadow: 0 6px 20px rgba(252, 211, 77, 0.45);
}

/* 状态选择器 - 颜色更淡 */
.status-selector {
  display: flex;
  gap: 12px;
}

.status-option {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px 20px;
  border-radius: 16px;
  border: 2px solid #ebecee;
  background: #fcfcfd;
  font-size: 14px;
  font-weight: 500;
  color: #7a8599;
  cursor: pointer;
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}

.status-option:hover {
  background: #f7f8fa;
  border-color: #dfe3e8;
}

.status-option.active {
  transform: translateY(-2px);
}

.status-option.available.active {
  background: linear-gradient(135deg, #e8f8f0 0%, #d0f2e8 100%);
  border-color: #68d391;
  color: #10b981;
  box-shadow: 0 3px 14px rgba(104, 211, 145, 0.25);
}

.status-option.busy.active {
  background: linear-gradient(135deg, #fefae0 0%, #fdf3c9 100%);
  border-color: #fcd34d;
  color: #d97706;
  box-shadow: 0 4px 16px rgba(245, 158, 11, 0.3);
}

.option-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #9ca3af;
  transition: all 0.3s ease;
}

.status-option.available .option-dot {
  background: #9ca3af;
}

.status-option.available.active .option-dot {
  background: #10b981;
  box-shadow: 0 0 8px rgba(16, 185, 129, 0.6);
}

.status-option.busy .option-dot {
  background: #9ca3af;
}

.status-option.busy.active .option-dot {
  background: #f59e0b;
  box-shadow: 0 0 8px rgba(245, 158, 11, 0.6);
}

/* 手机端优化 */
@media (max-width: 480px) {
  .table-dialog :deep(.el-dialog) {
    border-radius: 20px;
    margin: 8px;
    max-width: calc(100% - 16px);
  }
  
  .dialog-header {
    padding: 16px;
    gap: 12px;
  }
  
  .dialog-icon {
    width: 40px;
    height: 40px;
    border-radius: 14px;
    font-size: 18px;
  }
  
  .dialog-title {
    font-size: 17px;
  }
  
  .form-wrapper {
    padding: 16px;
  }
  
  .input-wrapper {
    min-height: 44px;
    border-radius: 12px;
  }
  
  .dialog-actions {
    padding: 12px 16px;
    gap: 10px;
  }
  
  .btn-secondary,
  .btn-primary {
    padding: 12px 16px;
    border-radius: 14px;
    font-size: 14px;
  }
}

/* 进场动画 */
.animate-item {
  animation: slide-up 0.6s ease both;
  animation-delay: calc(var(--delay) * 0.1s);
  opacity: 0;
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

.page-content {
  min-height: 100%;
  background: linear-gradient(180deg, #F4F9F7 0%, #ffffff 100%);
}
</style>