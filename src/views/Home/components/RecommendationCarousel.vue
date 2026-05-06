<script setup lang="ts">
import { ref } from 'vue'
import type { Dish } from '@/types'
import { UserRole } from '@/types'
import LazyImage from '@/components/LazyImage.vue'
import { Delete } from '@element-plus/icons-vue'

defineProps<{
  recommendDishes: Dish[]
  quantities: Record<number, number>
  currentRole?: UserRole
}>()

const emit = defineEmits<{
  (e: 'inc', id: number): void
  (e: 'dec', id: number): void
  (e: 'openDetail', dish: Dish): void
  (e: 'edit', dish: Dish): void
}>()

const formatMoney = (v: number) => `¥${v.toFixed(0)}`

const handleDishClick = (dish: Dish) => {
  emit('openDetail', dish)
}

const isMerchant = (role?: UserRole) => role === UserRole.MERCHANT

const showConfirm = ref(false)
const pendingDecId = ref<number | null>(null)

const handleDecClick = (id: number) => {
  pendingDecId.value = id
  showConfirm.value = true
}

const handleConfirmAction = () => {
  if (pendingDecId.value !== null) {
    emit('dec', pendingDecId.value)
  }
  showConfirm.value = false
  pendingDecId.value = null
}

const closeConfirm = () => {
  showConfirm.value = false
  pendingDecId.value = null
}
</script>

<template>
  <div class="section">
    <div class="section-title">
      <span>今日超值推荐</span>
    </div>
    <div class="recommend">
      <div v-for="d in recommendDishes" :key="d.id" class="rec-card" @click="handleDishClick(d)">
        <div class="img-container">
          <LazyImage class="rec-img" :src="d.image" :alt="d.name" width="96px" height="72px" />
        </div>
        <div class="rec-name">{{ d.name }}</div>
        <div class="rec-price">
          <span>{{ formatMoney(d.price) }}</span>
          <div class="stepper">
            <!-- 用户身份：显示购物车操作 -->
            <template v-if="!isMerchant(currentRole)">
              <button v-if="(quantities[d.id] || 0) > 0" class="step-btn" @click.stop="emit('dec', d.id)">-</button>
              <span v-if="(quantities[d.id] || 0) > 0" class="count">{{ quantities[d.id] }}</span>
              <button class="add-btn" @click.stop="emit('inc', d.id)">+</button>
            </template>
            <!-- 商家身份：显示编辑按钮和减号 -->
            <template v-else>
              <div class="merchant-actions">
                <button class="step-btn merchant-btn" @click.stop="handleDecClick(d.id)">-</button>
                <button class="edit-btn" @click.stop="emit('edit', d)">编辑</button>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>

  <Transition name="smooth-pop">
    <div v-if="showConfirm" class="overlay-mask" @click="closeConfirm">
      <div class="popup-card confirm-card" @click.stop>
        <div class="confirm-icon-box">
          <el-icon>
            <Delete />
          </el-icon>
        </div>
        <h3 class="popup-title">确认删除这道菜品？</h3>
        <p class="popup-body">删除后该内容将无法恢复，请谨慎操作。</p>
        <div class="confirm-actions">
          <button class="btn-secondary" @click="closeConfirm">取消</button>
          <button class="btn-primary" @click="handleConfirmAction">确定执行</button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.section {
  background: var(--bg-white);
  border-radius: 16px;
  padding: 20px 10px 0 10px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 800;
  color: var(--primary);
  margin-bottom: 12px;
}

.recommend {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding-bottom: 12px;
  scrollbar-width: none;
}

.recommend::-webkit-scrollbar {
  display: none;
}

.rec-card {
  width: 104px;
  flex: 0 0 auto;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.rec-card:hover {
  transform: translateY(-4px) scale(1.02);
}

.rec-img {
  width: 104px;
  height: 78px;
  border-radius: 18px;
  object-fit: cover;
  display: block;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.rec-card:hover .rec-img {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.rec-name {
  margin-top: 8px;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-main);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.rec-price {
  margin-top: 4px;
  font-size: 13px;
  color: var(--primary);
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stepper {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.step-btn,
.add-btn {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: none;
  font-size: 14px;
  line-height: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  padding: 0;
}

.step-btn {
  background: #f5f5f5;
  color: #666;
}

.add-btn {
  background: #e0a9b6;
  color: white;
  font-weight: bold;
}

.step-btn:hover {
  transform: scale(1.1);
  background: #e0e0e0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.add-btn:hover {
  transform: scale(1.1);
  background: #e3b4cd;
  box-shadow: 0 4px 12px rgba(255, 107, 53, 0.3);
}

.step-btn:active,
.add-btn:active {
  transform: scale(0.95);
}

/* 商家模式按钮样式 */
.merchant-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.merchant-btn {
  background: #e0a9b6;
  color: white;
  font-weight: bold;
}

.edit-btn {
  width: 45px;
  height: 25px;
  padding: 2px 8px;
  border-radius: 10px;
  border: 1px solid #CFA7B5;
  background: var(--bg-white);
  color: #CFA7B5;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s ease;
  white-space: nowrap;
  cursor: pointer;
}

.rec-card .edit-btn {
  width: 43px;
  font-size: 12px;
}

.edit-btn:active {
  background: #F5F0F2;
  transform: scale(0.95);
}

.count {
  min-width: 14px;
  text-align: center;
  font-size: 11px;
  color: var(--text-main);
  font-weight: 700;
}

@media (max-width: 360px) {

  .rec-card,
  .rec-img {
    width: 96px;
  }
}

.overlay-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.popup-card {
  background: white;
  width: 85%;
  max-width: 320px;
  border-radius: 20px;
  padding: 28px 24px;
  text-align: center;
}

.confirm-card .popup-title {
  font-size: 17px;
  font-weight: 700;
  color: #2D3E4F;
  margin: 0 0 8px;
}

.confirm-card .popup-body {
  font-size: 14px;
  color: #6B8C7E;
  margin: 0 0 24px;
  line-height: 1.5;
}

.confirm-icon-box {
  width: 56px;
  height: 56px;
  background: #FFF0F0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}

.confirm-icon-box .el-icon {
  font-size: 28px;
  color: #E57B7B;
}

.confirm-actions {
  display: flex;
  gap: 12px;
}

.confirm-actions button {
  flex: 1;
  padding: 12px 20px;
  border-radius: 24px;
  font-size: 15px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary {
  background: #F5F5F5;
  color: #666;
}

.btn-secondary:active {
  background: #E8E8E8;
}

.btn-primary {
  background: linear-gradient(135deg, #E8C4CF 0%, #CFA7B5 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(207, 167, 181, 0.3);
}

.btn-primary:active {
  transform: scale(0.98);
}

.smooth-pop-enter-active,
.smooth-pop-leave-active {
  transition: opacity 0.3s ease;
}

.smooth-pop-enter-active .popup-card,
.smooth-pop-leave-active .popup-card {
  transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.3s ease;
}

.smooth-pop-enter-from .popup-card {
  opacity: 0;
  transform: scale(0.9);
}

.smooth-pop-leave-to .popup-card {
  opacity: 0;
  transform: scale(0.9);
}

.smooth-pop-enter-from,
.smooth-pop-leave-to {
  opacity: 0;
}
</style>
