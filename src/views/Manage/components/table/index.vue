<template>
  <div class="table-manage-page">
        <!-- 页面头部 -->
        <div class="page-header animate-item" style="--delay: 0">
      <div class="header-left">
        <span class="page-pill"></span>
        <h2 class="page-title">餐桌管理</h2>
      </div>
      <button class="add-btn" @click="openAddDialog">+ 新增餐桌</button>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-row">
      <div class="stat-card stat-total animate-item" style="--delay: 1">
        <div class="stat-icon-wrapper">
          <div class="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
          </div>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ tableList.length }}</div>
          <div class="stat-label">总桌数</div>
        </div>
        <div class="stat-bg"></div>
      </div>
      <div class="stat-card stat-available animate-item" style="--delay: 2">
        <div class="stat-icon-wrapper">
          <div class="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M8 12l2 2 4-4" />
            </svg>
          </div>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ availableCount }}</div>
          <div class="stat-label">空闲中</div>
        </div>
        <div class="stat-bg"></div>
      </div>
      <div class="stat-card stat-busy animate-item" style="--delay: 3">
        <div class="stat-icon-wrapper">
          <div class="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10" />
              <path d="M12 6v6l4 2" />
            </svg>
          </div>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ busyCount }}</div>
          <div class="stat-label">用餐中</div>
        </div>
        <div class="stat-bg"></div>
      </div>
    </div>

    <!-- 卡片列表 -->
    <div class="card-list">
      <div class="card animate-item" :style="{ '--delay': 4 + index }" v-for="(row, index) in tableList" :key="row.id" :class="{ active: expandedId === row.id }">
        <div class="card-main" @click="toggleCard(row.id)">
          <div class="card-icon" :class="row.status === '空闲' ? 'available' : 'busy'">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 8h1a4 4 0 010 8h-1" />
              <path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z" />
              <line x1="6" y1="1" x2="6" y2="4" />
              <line x1="10" y1="1" x2="10" y2="4" />
              <line x1="14" y1="1" x2="14" y2="4" />
            </svg>
          </div>

          <div class="card-content">
            <div class="card-title">
              <span class="table-no">{{ row.tableNo }}</span>
              <span class="table-position" v-if="row.position">· {{ row.position }}</span>
            </div>
            <div class="card-status">
              <span class="status-indicator" :class="row.status === '空闲' ? 'available' : 'busy'"></span>
              <span class="status-text">{{ row.status }}</span>
              <span class="capacity-badge">{{ row.capacity }}人桌</span>
            </div>
            <div class="card-desc" v-if="row.description">{{ row.description }}</div>
          </div>

          <div class="card-actions-top">
            <button class="icon-btn edit" @click.stop="openEdit(row)" title="编辑">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </button>
            <button class="icon-btn delete" @click.stop="openDelete(row)" title="删除">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
              </svg>
            </button>
          </div>
        </div>

        <!-- 展开二维码区域 -->
        <transition name="expand">
          <div class="card-qr-section" v-if="expandedId === row.id">
            <div class="qr-divider">
              <span>餐桌二维码</span>
            </div>
            <div class="qr-content">
              <div class="qr-preview">
                <div class="qr-placeholder">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <rect x="3" y="3" width="7" height="7" />
                    <rect x="14" y="3" width="7" height="7" />
                    <rect x="3" y="14" width="7" height="7" />
                    <rect x="14" y="14" width="3" height="3" />
                    <rect x="18" y="14" width="3" height="3" />
                    <rect x="14" y="18" width="3" height="3" />
                    <rect x="18" y="18" width="3" height="3" />
                  </svg>
                </div>
              </div>
              <div class="qr-info">
                <div class="qr-table-name">{{ row.tableNo }}</div>
                <div class="qr-desc">扫码即可点餐</div>
              </div>
              <button class="qr-btn" @click.stop="openQr(row)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                  <rect x="14" y="14" width="3" height="3" />
                  <rect x="18" y="14" width="3" height="3" />
                  <rect x="14" y="18" width="3" height="3" />
                  <rect x="18" y="18" width="3" height="3" />
                </svg>
                查看大图
              </button>
            </div>
          </div>
        </transition>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="tableList.length === 0" class="empty-state">
      <div class="empty-illustration">
        <svg viewBox="0 0 100 100" fill="none">
          <circle cx="50" cy="50" r="45" stroke="#e5e7eb" stroke-width="2" stroke-dasharray="8 4" />
          <path d="M35 40h30M35 50h20M35 60h25" stroke="#d1d5db" stroke-width="3" stroke-linecap="round" />
        </svg>
      </div>
      <h3 class="empty-title">暂无餐桌</h3>
      <p class="empty-desc">点击上方按钮添加第一个餐桌</p>
      <button class="empty-btn" @click="openAddDialog">添加餐桌</button>
    </div>

    <!-- 编辑/新增弹窗 -->
    <el-dialog v-model="editDialog" width="420px" class="table-dialog" :show-close="false" center>
      <template #header>
        <div class="dialog-header">
          <div class="dialog-icon" :class="formData.id ? 'edit-mode' : 'add-mode'">
            <svg v-if="formData.id" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="16" />
              <line x1="8" y1="12" x2="16" y2="12" />
            </svg>
          </div>
          <div class="dialog-title-group">
            <h2 class="dialog-title">{{ formData.id ? '编辑餐桌' : '新增餐桌' }}</h2>
            <p class="dialog-subtitle">{{ formData.id ? '修改桌位信息' : '创建新的桌位' }}</p>
          </div>
        </div>
      </template>

      <div class="form-wrapper">
        <div class="form-item">
          <label class="form-label">
            <span class="label-icon">#</span>
            桌号
            <span class="required">*</span>
          </label>
          <div class="input-group">
            <input type="text" v-model="formData.tableNo" placeholder="例如：A01" class="form-input" />
          </div>
        </div>

        <div class="form-item">
          <label class="form-label">
            <span class="label-icon">◉</span>
            位置
          </label>
          <div class="input-group">
            <select v-model="formData.position" class="form-select">
              <option value="">选择位置</option>
              <option value="靠窗位">靠窗位</option>
              <option value="安静角落">安静角落</option>
              <option value="多人圆桌">多人圆桌</option>
              <option value="吧台式">吧台式</option>
              <option value="大厅">大厅</option>
              <option value="包厢">包厢</option>
            </select>
          </div>
        </div>

        <div class="form-item">
          <label class="form-label">
            <span class="label-icon">◎</span>
            座位数
          </label>
          <div class="input-group">
            <select v-model="formData.capacity" class="form-select">
              <option :value="1">1人桌</option>
              <option :value="2">2人桌</option>
              <option :value="3">3人桌</option>
              <option :value="4">4人桌</option>
              <option :value="6">6人桌</option>
              <option :value="8">8人桌</option>
              <option :value="10">10人桌</option>
              <option :value="12">12人桌</option>
            </select>
          </div>
        </div>

        <div class="form-item">
          <label class="form-label">
            <span class="label-icon">✎</span>
            桌位描述
          </label>
          <div class="input-group">
            <textarea v-model="formData.description" class="form-textarea" placeholder="请输入桌位描述，如：适合情侣约会、靠近窗户等"></textarea>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <button class="btn btn-cancel" @click="editDialog = false">取消</button>
          <button class="btn btn-confirm" :class="{ edit: formData.id }" @click="submitForm">
            <svg v-if="formData.id" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            {{ formData.id ? '保存' : '添加' }}
          </button>
        </div>
      </template>
    </el-dialog>

    <!-- 删除确认弹窗 -->
    <el-dialog v-model="deleteDialog" width="360px" class="delete-dialog" :show-close="false" center :style="{ borderRadius: '30px' }">
      <div class="delete-dialog-content">
        <!-- 图标区域 -->
        <div class="delete-icon-wrapper">
          <div class="delete-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
              <line x1="10" y1="11" x2="10" y2="17" />
              <line x1="14" y1="11" x2="14" y2="17" />
            </svg>
          </div>
        </div>

        <!-- 标题区域 -->
        <div class="delete-title-section">
          <h3 class="delete-title">确认删除这个餐桌？</h3>
        </div>

        <!-- 提示文字 -->
        <p class="delete-hint">此操作将永久清空当前餐桌。</p>

        <!-- 底部按钮 -->
        <div class="delete-dialog-footer">
          <button class="delete-btn cancel-btn" @click="deleteDialog = false">
            取消
          </button>
          <button class="delete-btn confirm-btn" @click="confirmDelete">
            确定执行
          </button>
        </div>
      </div>
    </el-dialog>

    <TableQRCode ref="qrCodeRef" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import TableQRCode from './components/TableQRCode.vue'
import { ElMessage, ElMessageBox } from 'element-plus'

interface TableRow {
  id: number
  tableNo: string
  position: string
  status: string
  capacity: number
  description: string
}

const tableList = ref<TableRow[]>([
  { id: 1, tableNo: 'A01', position: '靠窗位', status: '空闲', capacity: 2, description: '适合情侣约会' },
  { id: 2, tableNo: 'A02', position: '大厅', status: '用餐中', capacity: 4, description: '四人桌，靠近入口' },
  { id: 3, tableNo: 'A03', position: '包厢', status: '空闲', capacity: 8, description: '私密空间，适合聚会' },
  { id: 4, tableNo: 'B01', position: '安静角落', status: '空闲', capacity: 2, description: '安静舒适，适合阅读' },
  { id: 5, tableNo: 'B02', position: '吧台式', status: '用餐中', capacity: 1, description: '单人座位' },
])

const expandedId = ref<number | null>(null)
const toggleCard = (id: number) => {
  expandedId.value = expandedId.value === id ? null : id
}

const editDialog = ref(false)
const deleteDialog = ref(false)
const currentRow = ref<TableRow | null>(null)

const formData = ref<TableRow>({
  id: 0,
  tableNo: '',
  position: '',
  status: '空闲',
  capacity: 2,
  description: '',
})

const qrCodeRef = ref<any>(null)

const availableCount = computed(() => tableList.value.filter(t => t.status === '空闲').length)
const busyCount = computed(() => tableList.value.filter(t => t.status === '用餐中').length)

const openEdit = (row: TableRow) => {
  currentRow.value = row
  formData.value = { ...row }
  editDialog.value = true
}

const openDelete = (row: TableRow) => {
  currentRow.value = row
  deleteDialog.value = true
}

const openQr = (row: TableRow) => {
  qrCodeRef.value?.open(row)
}

const openAddDialog = () => {
  formData.value = { id: 0, tableNo: '', position: '', status: '空闲', capacity: 2, description: '' }
  editDialog.value = true
}

const submitForm = () => {
  if (!formData.value.tableNo.trim()) {
    ElMessage.error('请输入桌号')
    return
  }
  const idx = tableList.value.findIndex(i => i.id === formData.value.id)
  if (idx !== -1) {
    tableList.value[idx] = { ...formData.value }
    ElMessage.success('修改成功')
  } else {
    const maxId = Math.max(...tableList.value.map(i => i.id))
    tableList.value.push({ ...formData.value, id: maxId + 1 })
    ElMessage.success('添加成功')
  }
  editDialog.value = false
}

const confirmDelete = () => {
  tableList.value = tableList.value.filter(i => i.id !== currentRow.value?.id)
  deleteDialog.value = false
  ElMessage.success('删除成功')
}
</script>

<style scoped>
.table-manage-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #fafbfc 0%, #f3f4f6 100%);
  padding: 24px;
}

/* 头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 12px 16px;
  border-radius: 14px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-right: 0;
  margin-right: 0;
  margin-left: -5px;
}

.page-pill {
  width: 8px;
  height: 20px;
  background: linear-gradient(180deg, rgb(200, 175, 218) 0%, rgb(186, 156, 201) 100%);
  border-radius: 10px;
  box-shadow: 0 2px 4px rgba(186, 156, 201, 0.3);
  position: relative;
  overflow: hidden;
}

.page-pill::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 50%;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, transparent 100%);
}

.page-title {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: #1f1d1d;
  letter-spacing: 1px;
}

.page-desc {
  margin: 6px 0 0;
  font-size: 14px;
  color: #6b7280;
}

.add-btn {
  width: 100px;
  height: 36px;
  background: linear-gradient(135deg, rgb(200, 175, 218), rgb(186, 156, 201));
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  transform: translateZ(0);
  will-change: transform, box-shadow;
  backface-visibility: hidden;
}

.add-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(186, 156, 201, 0.3);
}

.btn-icon {
  font-size: 16px;
}

/* 统计卡片 */
.stats-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  position: relative;
  padding: 20px;
  background: white;
  border-radius: 16px;
  display: flex;
  align-items: center;
  gap: 16px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.stat-icon-wrapper {
  position: relative;
  z-index: 1;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon svg {
  width: 24px;
  height: 24px;
}

.stat-total .stat-icon {
  background: #EDF4FE;
  color: #9EB8E8;
}

.stat-available .stat-icon {
  background: #EDFDF3;
  color: #8EDBA8;
}

.stat-busy .stat-icon {
  background: #FEEBD4;
  color: #E8C0A0;
}

.stat-info {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #1f2937;
  line-height: 1;
}

.stat-label {
  font-size: 13px;
  color: #6b7280;
  margin-top: 4px;
}

.stat-bg {
  position: absolute;
  right: -10px;
  bottom: -10px;
  width: 80px;
  height: 80px;
  border-radius: 50%;
  opacity: 0.5;
}

.stat-total .stat-bg {
  background: #EDF4FE;
}

.stat-available .stat-bg {
  background: #EDFDF3;
}

.stat-busy .stat-bg {
  background: #FEEBD4;
}

/* 卡片列表 */
.card-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.card.active {
  box-shadow: 0 4px 16px rgba(99, 102, 241, 0.15);
}

.card-main {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  gap: 16px;
  cursor: pointer;
}

.card-icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-icon svg {
  width: 26px;
  height: 26px;
}

.card-icon.available {
  background: #EDFDF3;
  color: #8EDBA8;
}

.card-icon.busy {
  background: #FEEBD4;
  color: #E8C0A0;
}

.card-content {
  flex: 1;
  min-width: 0;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
}

.table-no {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
}

.table-position {
  font-size: 14px;
  color: #6b7280;
}

.card-status {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-indicator.available {
  background: #22c55e;
}

.status-indicator.busy {
  background: #f59e0b;
}

.status-text {
  font-size: 13px;
  color: #6b7280;
}

.capacity-badge {
  padding: 2px 8px;
  background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
  color: #2563eb;
  font-size: 11px;
  font-weight: 500;
  border-radius: 10px;
  margin-left: 8px;
}

.card-desc {
  font-size: 13px;
  color: #9ca3af;
  margin-top: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-actions-top {
  display: flex;
  gap: 8px;
}

.icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.icon-btn svg {
  width: 18px;
  height: 18px;
}

.icon-btn.edit {
  background: #EDF4FE;
  color: #9EB8E8;
}

.icon-btn.edit:hover {
  background: #9EB8E8;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(158, 184, 232, 0.4);
}

.icon-btn.delete {
  background: #FEEBD4;
  color: #E8C0A0;
}

.icon-btn.delete:hover {
  background: #E8C0A0;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(232, 192, 160, 0.4);
}

/* 二维码区域 */
.card-qr-section {
  padding: 0 20px 20px;
}

.qr-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  color: #9ca3af;
  font-size: 12px;
}

.qr-divider::before,
.qr-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e5e7eb;
}

.qr-content {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #f9fafb;
  border-radius: 12px;
}

.qr-preview {
  width: 64px;
  height: 64px;
  flex-shrink: 0;
}

.qr-placeholder {
  width: 100%;
  height: 100%;
  background: white;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.qr-placeholder svg {
  width: 40px;
  height: 40px;
  color: #d1d5db;
}

.qr-info {
  flex: 1;
}

.qr-table-name {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.qr-desc {
  font-size: 13px;
  color: #6b7280;
  margin-top: 2px;
}

.qr-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(16, 185, 129, 0.3);
}

.qr-btn svg {
  width: 16px;
  height: 16px;
}

/* 展开动画 */
.expand-enter-active,
.expand-leave-active {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  overflow: hidden;
}

.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  max-height: 0;
  padding-top: 0;
  padding-bottom: 0;
}

.expand-enter-to,
.expand-leave-from {
  opacity: 1;
  max-height: 200px;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
}

.empty-illustration {
  width: 120px;
  height: 120px;
  margin-bottom: 20px;
}

.empty-illustration svg {
  width: 100%;
  height: 100%;
}

.empty-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
}

.empty-desc {
  font-size: 14px;
  color: #6b7280;
  margin: 8px 0 24px;
}

.empty-btn {
  padding: 12px 28px;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

/* 弹窗 */
/* class 与 .el-dialog 在同一节点，必须用 .el-dialog.table-dialog 复合选择器 */
:deep(.el-dialog.table-dialog) {
  border-radius: 20px;
  overflow: hidden;
  width: min(420px, calc(100vw - 32px)) !important;
  max-width: calc(100vw - 32px) !important;
  --el-dialog-width: min(420px, calc(100vw - 32px)) !important;
  box-sizing: border-box;
}



.table-dialog :deep(.el-dialog__header) {
  padding: 0;
  margin: 0;
}

.table-dialog :deep(.el-dialog__body) {
  padding: 0;
}

.table-dialog :deep(.el-dialog__footer) {
  padding: 0;
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 12px;
  background-color: #ffffff;
  min-width: 0;
  box-sizing: border-box;
}

.dialog-icon {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dialog-icon svg {
  width: 18px;
  height: 18px;
}

.dialog-icon.add-mode {
  background: rgb(188, 158, 203);
  color: white;
}

.dialog-icon.edit-mode {
  background: rgb(237, 244, 254);
  color: #3b82f6;
}

.dialog-title-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
}

.dialog-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
}

.dialog-subtitle {
  margin: 4px 0 0;
  font-size: 13px;
  color: #6b7280;
}

/* 删除弹窗样式 */
.delete-dialog {
  :deep(.el-dialog) {
    --el-dialog-border-radius: 30px !important;
    border-radius: 30px !important;
    overflow: hidden !important;
    border: none !important;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  }
}

.delete-dialog :deep(.el-dialog__header) {
  padding: 0;
  margin: 0;
}

.delete-dialog :deep(.el-dialog__body) {
  padding: 0;
  margin: 0;
}

.delete-dialog-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px 24px;
  min-height: 280px;
}

.delete-icon-wrapper {
  margin-bottom: 20px;
}

.delete-icon {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: #ffeaea;
  display: flex;
  align-items: center;
  justify-content: center;
}

.delete-icon svg {
  width: 32px;
  height: 32px;
}

.delete-title-section {
  text-align: center;
  margin-bottom: 8px;
}

.delete-title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #333333;
}

.delete-hint {
  margin: 0 0 24px;
  font-size: 14px;
  color: #999999;
  text-align: center;
}

.delete-dialog-footer {
  display: flex;
  gap: 12px;
  width: 100%;
}

.delete-btn {
  flex: 1;
  height: 44px;
  border-radius: 22px;
  border: none;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.delete-btn.cancel-btn {
  background: #f5f5f5;
  color: #666666;
}

.delete-btn.cancel-btn:hover {
  background: #eeeeee;
}

.delete-btn.cancel-btn:active {
  background: #e0e0e0;
}

.delete-btn.confirm-btn {
  background: #7fb8a3;
  color: white;
}

.delete-btn.confirm-btn:hover {
  background: #6fa893;
}

.delete-btn.confirm-btn:active {
  background: #5f9883;
}

.form-wrapper {
  padding: 12px 16px;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
}

.form-item {
  margin-bottom: 12px;
}

.form-item:last-child {
  margin-bottom: 0;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 6px;
}

.label-icon {
  font-size: 12px;
  color: #9ca3af;
}

.required {
  color: #ef4444;
}

.input-group {
  position: relative;
}

.form-input,
.form-select {
  width: 100%;
  padding: 10px 14px;
  background: #f9fafb;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 14px;
  color: #1f2937;
  transition: all 0.2s ease;
  box-sizing: border-box;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #6366f1;
  background: white;
}

.form-input::placeholder,
.form-textarea::placeholder {
  color: #9ca3af;
}

.form-textarea {
  width: 100%;
  min-height: 60px;
  resize: vertical;
  font-family: inherit;
  line-height: 1.5;
  padding: 10px 12px;
  background: #f9fafb;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 14px;
  color: #1f2937;
  transition: all 0.2s ease;
  box-sizing: border-box;
}

.form-textarea:focus {
  outline: none;
  border-color: #6366f1;
  background: white;
}

.form-select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%239ca3af'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 16px;
  padding-right: 40px;
}

.status-selector {
  display: flex;
  gap: 10px;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}

.status-option {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  background: #f9fafb;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 14px;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s ease;
}

.status-option.active.available {
  background: #d1fae5;
  border-color: #10b981;
  color: #059669;
}

.status-option.active.busy {
  background: #fef3c7;
  border-color: #f59e0b;
  color: #d97706;
}

.option-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.option-dot.available {
  background: #10b981;
}

.option-dot.busy {
  background: #f59e0b;
}

.dialog-footer {
  display: flex;
  gap: 10px;
  padding: 12px 16px;
  background: #ffffff;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
}

.btn {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 20px;
  border-radius: 24px;
  font-size: 15px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn svg {
  width: 18px;
  height: 18px;
}

/* 手机端适配 */
.btn-confirm {
  background: rgb(188, 158, 203);
  color: white;
  box-shadow: none;
}

.btn-confirm:hover {
  transform: translateY(-1px);
  background: rgb(170, 140, 185);
}

.btn-confirm:active {
  transform: scale(0.98);
  background: rgb(155, 125, 170);
}

.btn-confirm.edit {
  background: rgb(237, 244, 254);
  color: #3b82f6;
  box-shadow: none;
}

.btn-confirm.edit:hover {
  transform: translateY(-2px);
  background: rgb(220, 235, 255);
}

.btn-confirm.edit:active {
  transform: translateY(0);
  background: rgb(200, 220, 250);
}

/* 手机端适配 */
@media (max-width: 768px) {
  .table-manage-page {
    padding: 16px;
  }

  .page-header {
    flex-direction: row;
    align-items: center;
    gap: 12px;
    margin-bottom: 20px;
  }

  .page-title {
    font-size: 17px;
  }

  .page-desc {
    font-size: 12px;
  }

  .add-btn {
    padding: 8px 16px;
    font-size: 13px;
    gap: 6px;
  }

  .btn-icon {
    width: 18px;
    height: 18px;
    font-size: 14px;
  }

  /* 统计卡片保持横排 */
  .stats-row {
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
  }

  .stat-card {
    padding: 12px;
    gap: 8px;
  }

  .stat-icon {
    width: 36px;
    height: 36px;
  }

  .stat-icon svg {
    width: 18px;
    height: 18px;
  }

  .stat-value {
    font-size: 22px;
  }

  .stat-label {
    font-size: 11px;
    margin-top: 2px;
  }

  .stat-bg {
    width: 50px;
    height: 50px;
    right: -6px;
    bottom: -6px;
  }

  .card-main {
    padding: 14px 16px;
    gap: 12px;
  }

  .card-icon {
    width: 44px;
    height: 44px;
  }

  .card-icon svg {
    width: 22px;
    height: 22px;
  }

  .table-no {
    font-size: 16px;
  }

  .table-position {
    font-size: 12px;
  }

  .status-text {
    font-size: 12px;
  }

  .icon-btn {
    width: 32px;
    height: 32px;
  }

  .icon-btn svg {
    width: 16px;
    height: 16px;
  }
}

/* 小屏手机适配 */
@media (max-width: 375px) {
  .table-manage-page {
    padding: 12px;
  }

  .page-title {
    font-size: 17px;
  }

  .page-desc {
    font-size: 12px;
  }

  .add-btn {
    padding: 8px 16px;
    font-size: 13px;
  }

  .btn-icon {
    width: 18px;
    height: 18px;
    font-size: 14px;
  }

  .stats-row {
    gap: 8px;
  }

  .stat-card {
    padding: 10px;
    gap: 6px;
  }

  .stat-icon {
    width: 32px;
    height: 32px;
  }

  .stat-icon svg {
    width: 16px;
    height: 16px;
  }

  .stat-value {
    font-size: 18px;
  }

  .stat-label {
    font-size: 10px;
  }

  .stat-bg {
    width: 40px;
    height: 40px;
  }

  .card-main {
    padding: 12px;
  }

  .card-icon {
    width: 40px;
    height: 40px;
  }

  /* 弹窗手机端适配 */
  :deep(.el-dialog.table-dialog) {
    margin: 16px auto !important;
    width: min(420px, calc(100vw - 32px)) !important;
    max-width: calc(100vw - 32px) !important;
    max-height: calc(100vh - 32px) !important;
    overflow: hidden;
    --el-dialog-width: min(420px, calc(100vw - 32px)) !important;
    box-sizing: border-box;
  }

  .table-dialog :deep(.el-dialog__body) {
    max-height: calc(100vh - 180px);
    overflow-y: auto;
  }

  .dialog-header {
    padding: 16px;
    gap: 12px;
  }

  .dialog-icon {
    width: 40px;
    height: 40px;
  }

  .dialog-icon svg {
    width: 20px;
    height: 20px;
  }

  .dialog-title {
    font-size: 18px;
  }

  .dialog-subtitle {
    font-size: 12px;
  }

  .form-wrapper {
    padding: 16px;
  }

  .form-item {
    margin-bottom: 16px;
  }

  .form-input,
  .form-select {
    padding: 10px 14px;
    font-size: 13px;
  }

  .status-selector {
    gap: 8px;
  }

  .status-option {
    padding: 10px 8px;
    font-size: 13px;
    gap: 6px;
  }

  .dialog-footer {
    padding: 16px;
    gap: 10px;
  }

  .btn {
    padding: 12px 20px;
    font-size: 13px;
  }
}

/* 卡片入场动画 */
.animate-item {
  animation: card-appear 0.6s ease-out both;
  animation-delay: calc(var(--delay) * 0.1s);
  opacity: 0;
}

@keyframes card-appear {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
</style>
