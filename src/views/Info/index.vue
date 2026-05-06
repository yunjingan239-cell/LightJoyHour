<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { UserRole } from '@/types'
import {
  ArrowLeft,
  ArrowRight,
  CaretBottom,
  Delete,
  Bell,
  Present,
  ChatDotRound,
  ChatLineRound,
  Promotion
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

import { getMessageCenterList } from '@/api/move/info'

const router = useRouter()
const appStore = useAppStore()
const { currentRole } = storeToRefs(appStore)

const showMerchantActions = computed(
  () =>
    currentRole.value === UserRole.MERCHANT ||
    currentRole.value === UserRole.ADMIN
)

const noticeText = ref('加载 in...')
const topActivity = ref({
  title: '加载 in...',
  desc: '加载 in...'
})
const allMessages = ref<any[]>([])

const showDetail = ref(false)
const showPicker = ref(false)
const filterDate = ref('全部')
const filterType = ref('全部')
const pickerMode = ref<'date' | 'type'>('date')
const pickerTitle = ref('')
const pickerOptions = ref<string[]>([])
const selectedMsg = ref<any>(null)

const showConfirm = ref(false)
const confirmType = ref<'single' | 'all'>('single')
const msgIdToDelete = ref<number | null>(null)

//保存接口原始消息，用于刷新恢复
const apiMessages = ref<any[]>([])

onMounted(async () => {
  try {
    const res: any = await getMessageCenterList()
    if (res && res.code === 200 && res.data) {
      noticeText.value = res.data.notice
      topActivity.value = res.data.topActivity

      apiMessages.value = res.data.messageList.map((item: any) => {
        let mappedTypeTag = '系统公告'
        if (item.type === 'promotion') mappedTypeTag = '活动优惠'
        if (item.type === 'notice') mappedTypeTag = '订单通知'

        return {
          id: item.id,
          title: item.title,
          time: item.time,
          typeTag: mappedTypeTag,
          dateTag: '今天',
          content: item.content
        }
      })
    }
  } catch (error) {
    console.error('获取消息列表失败:', error)
    noticeText.value = '网络请求失败，请检查配置'
  }

  // 加载本地发布的消息
  const localMessages = JSON.parse(localStorage.getItem('allMessages') || '[]')
  // 合并：本地消息 + 接口消息
  allMessages.value = [...localMessages, ...apiMessages.value]
})

const filteredMessages = computed(() => {
  return allMessages.value.filter(msg => {
    const matchDate = filterDate.value === '全部' || msg.dateTag === filterDate.value
    const matchType = filterType.value === '全部' || msg.typeTag === filterType.value
    return matchDate && matchType
  })
})

const getIcon = (type: string) => {
  switch (type) {
    case '订单通知': return Promotion
    case '活动优惠': return Present
    case '系统公告': return Bell
    default: return ChatLineRound
  }
}

const getIconColor = (type: string) => {
  if (type === '活动优惠') return '#E8A87C'
  return '#7FB8A3'
}

const openDetail = (msg: any) => {
  selectedMsg.value = msg
  showDetail.value = true
}

const openPicker = (mode: 'date' | 'type') => {
  pickerMode.value = mode
  if (mode === 'date') {
    pickerTitle.value = '选择时间'
    pickerOptions.value = ['全部', '今天', '昨天', '最近一周']
  } else {
    pickerTitle.value = '选择类型'
    pickerOptions.value = ['全部', '订单通知', '活动优惠', '系统公告']
  }
  showPicker.value = true
}

const handlePickerSelect = (item: string) => {
  if (pickerMode.value === 'date') filterDate.value = item
  else filterType.value = item
  showPicker.value = false
}

const goToSystemNews = () => {
  router.push('/info/system-news')
}

const triggerDelete = (id: number) => {
  confirmType.value = 'single'
  msgIdToDelete.value = id
  showConfirm.value = true
}

const triggerCleanAll = () => {
  confirmType.value = 'all'
  showConfirm.value = true
}

const handleConfirmAction = () => {
 
  const local = JSON.parse(localStorage.getItem('allMessages') || '[]') || []

  if (confirmType.value === 'single' && msgIdToDelete.value !== null) {
    // 删除单条消息：从本地存储和allMessages中删除
    const newLocal = local.filter((m: any) => m.id !== msgIdToDelete.value)
    localStorage.setItem('allMessages', JSON.stringify(newLocal))
    allMessages.value = allMessages.value.filter((msg: any) => msg.id !== msgIdToDelete.value)
    ElMessage.success('消息删除成功')
  }

  if (confirmType.value === 'all') {
    // 清空所有消息：清空本地存储和API消息
    localStorage.setItem('allMessages', '[]')
    apiMessages.value = []
    allMessages.value = []
    ElMessage.success('消息清空成功')
  }

  closeConfirm()
}

const closeConfirm = () => {
  showConfirm.value = false
  msgIdToDelete.value = null
}

const goToPublish = () => {
  router.push('/info/publish')
}
</script>

<template>
  <div class="info-page">
    <div class="curved-header">
      <div class="nav-bar">
        <div style="width: 24px;"></div> <span class="nav-title">消息</span>
        <div style="width: 24px;"></div>
      </div>

      <div class="greeting-box">
        <h2>消息中心</h2>
        <div class="subtitle">
          <el-icon>
            <Bell />
          </el-icon>
          <span>{{ noticeText }}</span>
        </div>
      </div>
    </div>

    <div class="overlap-container">
      <div class="highlight-card" @click="goToSystemNews" style="cursor: pointer;">
        <div class="hl-left">
          <div class="icon-circle">
            <el-icon>
              <Present />
            </el-icon>
          </div>
          <div class="hl-text">
            <h4>{{ topActivity.title }}</h4>
            <p>{{ topActivity.desc }}</p>
          </div>
        </div>
        <el-icon class="hl-arrow">
          <ArrowRight />
        </el-icon>
      </div>

      <div class="smart-toolbar">
        <div class="tag-filters">
          <div class="filter-tag" @click="openPicker('date')">
            {{ filterDate === '全部' ? '时间' : filterDate }}
            <el-icon>
              <CaretBottom />
            </el-icon>
          </div>
          <div class="filter-tag" @click="openPicker('type')">
            {{ filterType === '全部' ? '类型' : filterType }}
            <el-icon>
              <CaretBottom />
            </el-icon>
          </div>
          <div
            v-if="showMerchantActions"
            class="filter-tag publish-btn"
            @click.stop="goToPublish"
          >
            发布信息
          </div>
        </div>
        <div class="clean-btn" @click="triggerCleanAll">
          <el-icon>
            <Delete />
          </el-icon> 清空
        </div>
      </div>

      <div class="message-feed">
        <div v-for="msg in filteredMessages" :key="msg.id" class="target-card" @click="openDetail(msg)">
          <div class="icon-box" :style="{ backgroundColor: getIconColor(msg.typeTag) + '15' }">
            <el-icon :style="{ color: getIconColor(msg.typeTag) }">
              <component :is="getIcon(msg.typeTag)" />
            </el-icon>
          </div>

          <div class="card-main">
            <div class="card-row">
              <span class="title-text">{{ msg.title }}</span>
            </div>
            <div class="time-text">{{ msg.time }}</div>
          </div>

          <el-icon class="card-del" @click.stop="triggerDelete(msg.id)">
            <Delete />
          </el-icon>
        </div>

        <div v-if="filteredMessages.length === 0" class="empty-state">
          <el-icon class="empty-icon">
            <ChatDotRound />
          </el-icon>
          <p>暂无消息</p>
        </div>
      </div>
    </div>

    <Transition name="fade">
      <div v-if="showDetail" class="overlay-mask" @click="showDetail = false">
        <div class="popup-card" @click.stop>
          <h3 class="popup-title">{{ selectedMsg?.title }}</h3>
          <p class="popup-body">{{ selectedMsg?.content }}</p>
          <button class="action-btn" @click="showDetail = false">确定</button>
        </div>
      </div>
    </Transition>

    <Transition name="smooth-pop">
      <div v-if="showConfirm" class="overlay-mask" @click="closeConfirm">
        <div class="popup-card confirm-card" @click.stop>
          <div class="confirm-icon-box">
            <el-icon>
              <Delete />
            </el-icon>
          </div>
          <h3 class="popup-title">
            {{ confirmType === 'all' ? '确认清空所有消息？' : '确认删除这条消息？' }}
          </h3>
          <p class="popup-body">
            {{ confirmType === 'all' ? '此操作将永久清空当前列表所有内容。' : '删除后该内容将无法恢复，请谨慎操作。' }}
          </p>
          <div class="confirm-actions">
            <button class="btn-secondary" @click="closeConfirm">取消</button>
            <button class="btn-primary" @click="handleConfirmAction">确定执行</button>
          </div>
        </div>
      </div>
    </Transition>

    <Transition name="smooth-pop">
      <div v-if="showPicker" class="overlay-mask align-bottom" @click="showPicker = false">
        <div class="bottom-sheet" @click.stop>
          <div class="sheet-header">
            <span @click="showPicker = false">取消</span>
            <span class="sheet-title">{{ pickerTitle }}</span>
            <span class="sheet-confirm" @click="showPicker = false">确定</span>
          </div>
          <div class="sheet-options">
            <div v-for="item in pickerOptions" :key="item" class="option-item"
              :class="{ 'is-selected': item === (pickerMode === 'date' ? filterDate : filterType) }"
              @click="handlePickerSelect(item)">
              {{ item }}
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.info-page {
  background-color: #F0F9F5;
  min-height: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.curved-header {
  background: linear-gradient(135deg, #E8F5F0 0%, #B6DBCB 100%);
  padding: 15px 20px 40px 20px;
  border-bottom-left-radius: 24px;
  border-bottom-right-radius: 24px;
  color: #2D4F3F;
}

.nav-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.nav-title {
  font-size: 18px;
  font-weight: 700;
}

.greeting-box h2 {
  margin: 0;
  font-size: 22px;
}

.subtitle {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  opacity: 0.85;
  margin-top: 8px;
}

.overlap-container {
  margin-top: -25px;
  padding: 0 16px;
  padding-bottom: 16px;
  flex: 1;
  overflow-y: auto;
}

.highlight-card {
  background: linear-gradient(to bottom right, #FFFFFF, #F8FCFA);
  border-radius: 16px;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  box-shadow: 0 4px 15px rgba(137, 190, 167, 0.08);
  border: 1px solid rgba(137, 190, 167, 0.1);
}

.hl-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.icon-circle {
  width: 42px;
  height: 42px;
  background: #FFF4E6;
  color: #F6AF64;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.hl-text h4 {
  margin: 0;
  font-size: 15px;
  color: #2D4F3F;
  font-weight: 700;
}

.hl-text p {
  margin: 4px 0 0;
  font-size: 12px;
  color: #6B8C7E;
}

.hl-arrow {
  color: #B6DBCB;
}

.smart-toolbar {
  display: flex;
  justify-content: space-between;
  padding: 10px 4px;
  margin-bottom: 4px;
}

.tag-filters {
  display: flex;
  gap: 10px;
}

.filter-tag {
  background: white;
  padding: 6px 14px;
  border-radius: 100px;
  font-size: 13px;
  color: #4A6B5C;
  display: flex;
  align-items: center;
  gap: 4px;
  border: 1px solid rgba(127, 184, 163, 0.15);
}

.publish-btn {
  color: #7FB8A3 !important;
  font-weight: 600;
  border: 1px solid #7FB8A3;
}

.clean-btn {
  font-size: 13px;
  color: #9ABFB0;
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}

.message-feed {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.target-card {
  background: white;
  border-radius: 16px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  position: relative;
  transition: transform 0.2s;
  box-shadow: 0 4px 12px rgba(137, 190, 167, 0.05);
}

.target-card:active {
  transform: scale(0.98);
}

.icon-box {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  margin-right: 14px;
  flex-shrink: 0;
}

.card-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.card-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title-text {
  font-size: 16px;
  font-weight: 700;
  color: #2D4F3F;
}

.time-text {
  font-size: 12px;
  color: #9ABFB0;
}

.card-del {
  position: absolute;
  right: 12px;
  top: 12px;
  font-size: 14px;
  color: #E0EDE7;
}

.target-card:hover .card-del {
  color: #B6DBCB;
}

.overlay-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(45, 79, 63, 0.2);
  backdrop-filter: blur(5px);
  z-index: 1000;
  display: flex;
  justify-content: center;
  align-items: center;
}

.align-bottom {
  align-items: flex-end;
}

.popup-card {
  background: white;
  width: 85%;
  max-width: 320px;
  border-radius: 20px;
  padding: 24px;
  text-align: center;
  box-shadow: 0 8px 30px rgba(45, 79, 63, 0.1);
  border: 1px solid rgba(137, 190, 167, 0.1);
}

.popup-title {
  margin: 0 0 12px;
  font-size: 18px;
  color: #2D4F3F;
  font-weight: 700;
}

.popup-body {
  font-size: 14px;
  color: #6B8C7E;
  line-height: 1.6;
  margin-bottom: 24px;
}

.action-btn {
  background: linear-gradient(135deg, #7FB8A3 0%, #68A08C 100%);
  color: white;
  border: none;
  width: 100%;
  padding: 12px;
  border-radius: 100px;
  font-weight: 700;
  box-shadow: 0 4px 10px rgba(104, 160, 140, 0.2);
}

.confirm-icon-box {
  width: 56px;
  height: 56px;
  background: #FFF0F0;
  color: #FF7D7D;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  margin: 0 auto 16px;
}

.confirm-actions {
  display: flex;
  gap: 12px;
}

.btn-secondary {
  flex: 1;
  background: #F0F5F2;
  color: #6B8C7E;
  border: none;
  padding: 12px;
  border-radius: 100px;
  font-weight: 700;
  font-size: 14px;
}

.btn-primary {
  flex: 1;
  background: linear-gradient(135deg, #7FB8A3 0%, #68A08C 100%);
  color: white;
  border: none;
  padding: 12px;
  border-radius: 100px;
  font-weight: 700;
  font-size: 14px;
}

.bottom-sheet {
  background: #ffffff;
  width: 100%;
  border-radius: 20px 20px 0 0;
  padding-bottom: env(safe-area-inset-bottom, 20px);
  box-shadow: 0 -4px 15px rgba(0, 0, 0, 0.05);
}

.sheet-header {
  display: flex;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #F0F5F2;
  font-size: 15px;
}

.sheet-title {
  font-weight: 700;
  color: #2D4F3F;
}

.sheet-confirm {
  color: #7FB8A3;
  font-weight: 700;
}

.sheet-options {
  padding: 15px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.option-item {
  padding: 14px;
  text-align: center;
  background: #F7FAF9;
  border-radius: 12px;
  font-size: 15px;
  color: #6B8C7E;
}

.is-selected {
  color: #FFFFFF;
  background: #7FB8A3;
  font-weight: 700;
  box-shadow: 0 4px 10px rgba(127, 184, 163, 0.2);
}

.smooth-pop-enter-active,
.smooth-pop-leave-active {
  transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.smooth-pop-enter-from,
.smooth-pop-leave-to {
  opacity: 0;
}

.smooth-pop-enter-active .popup-card,
.smooth-pop-leave-active .popup-card,
.smooth-pop-enter-active .bottom-sheet,
.smooth-pop-leave-active .bottom-sheet {
  transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.3s ease;
}

.smooth-pop-enter-from .popup-card {
  opacity: 0;
  transform: scale(0.9);
}

.smooth-pop-enter-from .bottom-sheet {
  opacity: 0;
  transform: translateY(20px) scale(0.98);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.empty-state {
  text-align: center;
  padding-top: 60px;
  color: #B6DBCB;
}

.empty-icon {
  font-size: 40px;
  margin-bottom: 10px;
  opacity: 0.6;
}
</style>