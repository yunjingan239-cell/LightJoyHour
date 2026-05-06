<template>
  <div class="table-list">
    <!-- 顶部栏 -->
    <div class="top-bar">
      <div class="title-group">
        <h3 class="page-title">餐桌管理</h3>
        <p class="page-desc">管理餐桌信息，支持新增/编辑/删除操作</p>
      </div>
      <el-button class="add-btn" @click="emitAdd">
        <el-icon><Plus /></el-icon> 新增餐桌
      </el-button>
    </div>

    <!-- 空状态 -->
    <div v-if="tableList.length === 0" class="empty-state">
      <div class="empty-icon"><el-icon><Coffee /></el-icon></div>
      <p class="empty-text">暂无餐桌数据</p>
      <el-button class="empty-btn" @click="emitAdd">立即添加</el-button>
    </div>

    <!-- 餐桌列表 -->
    <div v-else class="card-list">
      <div
        class="card"
        v-for="row in tableList"
        :key="row.id"
        :class="{ active: activeCardId === row.id }"
        @click="toggleCard(row.id)"
      >
        <div class="card-header">
          <div class="icon-wrapper"><el-icon><Coffee /></el-icon></div>
          <div class="basic-info">
            <div class="table-no">{{ row.tableNo }}</div>
            <div class="table-position">{{ row.position || '未设置位置' }}</div>
          </div>
          <el-tag
            :type="row.status === '空闲' ? 'success' : row.status === '用餐中' ? 'warning' : 'primary'"
            effect="light"
            class="status-tag"
          >
            {{ row.status }}
          </el-tag>
        </div>

        <transition name="slide-down">
          <div class="card-actions" v-if="activeCardId === row.id">
            <el-button size="small" class="action-btn edit-btn" @click.stop="emitEdit(row)">
              <el-icon><Edit /></el-icon> 编辑
            </el-button>
            <el-button size="small" class="action-btn delete-btn" @click.stop="emitDelete(row.id)">
              <el-icon><Delete /></el-icon> 删除
            </el-button>
            <el-button size="small" class="action-btn qr-btn" @click.stop="emitQRCode(row)">
              <el-icon><Picture /></el-icon> 二维码
            </el-button>
          </div>
        </transition>
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="null"
      width="420px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :before-close="() => false"
      class="adaptive-dialog"
      destroy-on-close
    >
      <div class="dialog-header">
        <div class="header-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </div>
        <div class="header-text">
          <h2>{{ formData.id ? '编辑餐桌' : '新增餐桌' }}</h2>
          <p>创建新的桌位</p>
        </div>
      </div>

      <div class="dialog-body">
        <el-form
          :model="formData"
          :rules="formRules"
          ref="formRef"
          class="dialog-form"
          label-width="60px"
        >
          <el-form-item label="桌号" prop="tableNo" class="form-item">
            <div class="label-with-prefix">
              <span class="prefix">#</span>
              <el-input
                v-model="formData.tableNo"
                placeholder="例如：A01"
                class="form-input"
                maxlength="10"
              />
            </div>
          </el-form-item>

          <el-form-item label="位置" prop="position" class="form-item">
            <div class="label-with-prefix">
              <span class="prefix">◉</span>
              <el-select
                v-model="formData.position"
                placeholder="选择位置"
                class="form-select"
              >
                <el-option label="靠窗位" value="靠窗位" />
                <el-option label="大厅" value="大厅" />
                <el-option label="包厢" value="包厢" />
                <el-option label="卡座" value="卡座" />
              </el-select>
            </div>
          </el-form-item>

          <el-form-item label="状态" prop="status" class="form-item">
            <div class="label-with-prefix">
              <span class="prefix">●</span>
              <div class="status-group">
                <div
                  class="status-btn"
                  :class="{ active: formData.status === '空闲' }"
                  @click="formData.status = '空闲'"
                >
                  <span class="dot free"></span>
                  空闲
                </div>
                <div
                  class="status-btn"
                  :class="{ active: formData.status === '用餐中' }"
                  @click="formData.status = '用餐中'"
                >
                  <span class="dot busy"></span>
                  用餐中
                </div>
              </div>
            </div>
          </el-form-item>
        </el-form>
      </div>

      <div class="dialog-footer">
        <el-button class="btn btn-cancel" @click="dialogVisible = false">取消</el-button>
        <el-button class="btn btn-add" @click="submitForm">
          <el-icon><Plus /></el-icon> {{ formData.id ? '保存' : '添加' }}
        </el-button>
      </div>
    </el-dialog>

    <!-- 删除确认弹窗 -->
    <el-dialog
      v-model="deleteDialogVisible"
      :title="null"
      width="320px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :before-close="() => false"
      class="clear-dialog"
      destroy-on-close
    >
      <div class="clear-modal-content">
        <div class="clear-icon-circle">
          <svg viewBox="0 0 24 24" fill="none" stroke="#e8714a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 6h18" />
            <path d="M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2" />
            <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z" />
            <path d="M10 11v6" />
            <path d="M14 11v6" />
          </svg>
        </div>
        <div class="clear-title">确认删除餐桌?</div>
        <div class="clear-subtext">此操作将永久删除该餐桌信息，请谨慎操作。</div>
        <div class="clear-actions">
          <button class="clear-btn clear-cancel" @click="deleteDialogVisible = false">取消</button>
          <button class="clear-btn clear-confirm" @click="handleDelete">确定执行</button>
        </div>
      </div>
    </el-dialog>

  </div>
</template>

<script setup>
import { defineProps, defineEmits, ref, nextTick } from 'vue'
import { Coffee, Plus, Edit, Delete, Picture } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  tableList: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['add', 'edit', 'delete', 'openQRCode'])

const formRef = ref(null)
const activeCardId = ref(null)
const dialogVisible = ref(false)
const deleteDialogVisible = ref(false)
const tableIdToDelete = ref(null)
const formData = ref({
  id: 0,
  tableNo: '',
  position: '',
  status: '空闲'
})

const formRules = ref({
  tableNo: [
    { required: true, message: '请输入桌号', trigger: 'blur' },
    { pattern: /^[A-Za-z0-9]+$/, message: '桌号仅支持字母和数字', trigger: 'blur' }
  ],
  position: [
    { required: true, message: '请选择餐桌位置', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择餐桌状态', trigger: 'change' }
  ]
})

const emitAdd = () => {
  formData.value = { id: 0, tableNo: '', position: '', status: '空闲' }
  dialogVisible.value = true
  nextTick(() => formRef.value?.clearValidate())
}

const emitEdit = (row) => {
  formData.value = { ...row }
  dialogVisible.value = true
  nextTick(() => formRef.value?.clearValidate())
}

const emitDelete = (id) => {
  tableIdToDelete.value = id
  deleteDialogVisible.value = true
}

const handleDelete = () => {
  emit('delete', tableIdToDelete.value)
  ElMessage.success('删除成功')
  deleteDialogVisible.value = false
}

const emitQRCode = (row) => emit('openQRCode', row)

const toggleCard = (id) => {
  activeCardId.value = activeCardId.value === id ? null : id
}

const submitForm = () => {
  formRef.value.validate((valid) => {
    if (!valid) return
    if (formData.value.id) {
      emit('edit', formData.value)
      ElMessage.success('餐桌编辑成功')
    } else {
      emit('add', formData.value)
      ElMessage.success('餐桌新增成功')
    }
    dialogVisible.value = false
  })
}
</script>

<!-- scoped：页面组件自身样式 -->
<style scoped>
.table-list {
  padding: 24px;
  background: #f8f9fa;
  min-height: 100vh;
  box-sizing: border-box;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28px;
}

.title-group .page-title {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  color: #1e293b;
}

.title-group .page-desc {
  margin: 4px 0 0;
  font-size: 14px;
  color: #64748b;
}

.add-btn {
  background: linear-gradient(135deg, #d472b5 0%, #b76ecc 100%);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0 16px;
  height: 40px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.empty-icon {
  font-size: 64px;
  color: #cbd5e1;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 16px;
  color: #64748b;
  margin: 0 0 20px;
}

.empty-btn {
  background: #f1f5f9;
  color: #3b82f6;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 8px 24px;
}

.card-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  transition: all 0.2s;
  border: 1px solid transparent;
}

.card:hover {
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}

.card.active {
  border-color: #d472b5;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 16px;
}

.icon-wrapper {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: #fce7f3;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #d472b5;
  flex-shrink: 0;
}

.basic-info .table-no {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
}

.basic-info .table-position {
  font-size: 14px;
  color: #64748b;
  margin-top: 4px;
}

.status-tag {
  border-radius: 8px;
  font-size: 12px;
  padding: 4px 8px;
  margin-left: auto;
}

.card-actions {
  display: flex;
  gap: 12px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f1f5f9;
}

.action-btn {
  flex: 1;
  border-radius: 8px;
  height: 36px;
}

.edit-btn {
  border: 1px solid #e2e8f0;
  color: #d472b5;
}

.delete-btn {
  background: #fee2e2;
  color: #ef4444;
  border: none;
}

.qr-btn {
  background: #dcfce7;
  color: #22c55e;
  border: none;
}

/* 新增/编辑弹窗 scoped 部分 */
:deep(.adaptive-dialog .el-dialog) {
  width: 420px !important;
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.1);
  border: none;
}

:deep(.adaptive-dialog .el-dialog__header) {
  display: none;
}

:deep(.adaptive-dialog .el-dialog__body) {
  padding: 0;
}

.dialog-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 24px;
  background: linear-gradient(135deg, #d472b5 0%, #b76ecc 100%);
  border-radius: 16px 16px 0 0;
  color: white;
}

.header-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255,255,255,0.2);
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-text h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.header-text p {
  margin: 4px 0 0;
  font-size: 12px;
  opacity: 0.8;
}

.dialog-body {
  padding: 24px;
  background: white;
}

.form-item {
  margin-bottom: 20px !important;
}

:deep(.form-item .el-form-item__label) {
  font-size: 14px;
  font-weight: 500;
  color: #1e293b;
  padding: 0 0 8px 0;
}

.label-with-prefix {
  display: flex;
  align-items: center;
  gap: 8px;
}

.prefix {
  font-size: 16px;
  color: #94a3b8;
  width: 20px;
  text-align: center;
}

.form-input :deep(.el-input__wrapper),
.form-select :deep(.el-select__wrapper) {
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  padding: 0 12px;
  height: 44px;
  font-size: 14px;
  box-shadow: none;
}

.status-group {
  display: flex;
  gap: 12px;
  flex: 1;
}

.status-btn {
  flex: 1;
  height: 44px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
  color: #475569;
  cursor: pointer;
  transition: all 0.2s;
}

.status-btn.active {
  border-color: #d472b5;
  background: #fce7f3;
  color: #d472b5;
  font-weight: 500;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.dot.free { background: #22c55e; }
.dot.busy { background: #f97316; }

.dialog-footer {
  display: flex;
  gap: 12px;
  padding: 16px 24px 24px;
  background: white;
  border-radius: 0 0 16px 16px;
}

.btn {
  flex: 1;
  height: 44px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
}

.btn-cancel {
  background: #f1f5f9;
  color: #64748b;
  border: 1px solid #e2e8f0;
}

.btn-add {
  background: linear-gradient(135deg, #d472b5 0%, #b76ecc 100%);
  color: white;
  border: none;
}

.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
}

.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* 手机端适配 */
@media (max-width: 768px) {
  .table-list { padding: 16px; }
  .top-bar { margin-bottom: 20px; }
  .title-group .page-title { font-size: 18px; }
  .title-group .page-desc { font-size: 12px; }
  .add-btn { padding: 0 12px; height: 36px; font-size: 13px; }
  .card { padding: 16px; }
  .icon-wrapper { width: 40px; height: 40px; }
  .basic-info .table-no { font-size: 16px; }

  :deep(.adaptive-dialog .el-dialog) {
    width: 100% !important;
    max-width: 100% !important;
    border-radius: 16px 16px 0 0 !important;
    position: fixed !important;
    bottom: 0 !important;
    left: 0 !important;
    right: 0 !important;
    top: auto !important;
    margin: 0 !important;
  }

  .dialog-header { padding: 16px 20px; }
  .header-icon { width: 36px; height: 36px; }
  .header-text h2 { font-size: 17px; }
  .dialog-body {
    padding: 20px;
    max-height: calc(85vh - 120px);
    overflow-y: auto;
  }
  .form-item { margin-bottom: 16px !important; }
  .form-input :deep(.el-input__wrapper),
  .form-select :deep(.el-select__wrapper),
  .status-btn { height: 48px; font-size: 15px; }
  .dialog-footer { padding: 16px 20px; }
  .btn { height: 48px; font-size: 15px; }
}
</style>

<!-- 
  ★ 非 scoped 全局样式 ★
  el-dialog 通过 teleport 挂载到 body，scoped 样式打不到
  必须用全局样式才能正确覆盖
-->
<style>
/* 删除确认弹窗 — 全局覆盖 */
.clear-dialog .el-overlay-dialog {
  display: flex;
  align-items: center;
  justify-content: center;
}

.clear-dialog .el-dialog {
  width: 320px !important;
  border-radius: 20px !important;
  background: #ffffff !important;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.16) !important;
  border: none !important;
  overflow: hidden !important;
  margin: 0 auto !important;
  padding: 0 !important;
}

.clear-dialog .el-dialog__header {
  display: none !important;
  padding: 0 !important;
  margin: 0 !important;
}

.clear-dialog .el-dialog__body {
  padding: 0 !important;
}

.clear-modal-content {
  padding: 36px 28px 28px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.clear-icon-circle {
  width: 72px;
  height: 72px;
  background: #fde8e3;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
}

.clear-icon-circle svg {
  width: 34px;
  height: 34px;
}

.clear-title {
  font-size: 20px;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 10px;
  letter-spacing: -0.2px;
}

.clear-subtext {
  font-size: 14px;
  color: #999;
  margin-bottom: 28px;
  line-height: 1.6;
  padding: 0 4px;
}

.clear-actions {
  display: flex;
  gap: 12px;
  width: 100%;
}

.clear-btn {
  flex: 1;
  height: 44px;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
  outline: none;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.clear-cancel {
  background: #ffffff;
  color: #333;
  border: 1.5px solid #d0d0d0;
}

.clear-cancel:hover {
  background: #f5f5f5;
}

.clear-confirm {
  background: #5aaa8a;
  color: white;
  border: none;
}

.clear-confirm:hover {
  background: #4d9a7c;
}

.clear-confirm:active {
  transform: scale(0.97);
}

/* 手机端：底部弹出 */
@media (max-width: 768px) {
  .clear-dialog .el-dialog {
    width: 100% !important;
    max-width: 100% !important;
    border-radius: 20px 20px 0 0 !important;
    position: fixed !important;
    bottom: 0 !important;
    left: 0 !important;
    right: 0 !important;
    top: auto !important;
    margin: 0 !important;
    box-shadow: 0 -4px 24px rgba(0, 0, 0, 0.12) !important;
  }

  .clear-modal-content {
    padding: 32px 24px 32px;
  }

  .clear-icon-circle {
    width: 62px;
    height: 62px;
    margin-bottom: 16px;
  }

  .clear-icon-circle svg {
    width: 28px;
    height: 28px;
  }

  .clear-title {
    font-size: 18px;
  }

  .clear-subtext {
    font-size: 13px;
    margin-bottom: 24px;
  }

  .clear-btn {
    height: 48px;
    font-size: 15px;
  }
}
</style>