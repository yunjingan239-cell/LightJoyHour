// src/api/move/coupon.ts
import request from '@/api/request'

// 获取优惠券列表
export const getCouponList = () => {
  console.log('发起优惠券API请求: /coupon')
  return request({
    url: '/coupon',
    method: 'get'
  })
}

// 优惠券数据类型定义
export interface CouponItem {
  id: number
  price: number
  condition: string
  title: string
  validUntil: string
  status?: 'available' | 'used' | 'expired'
  color: string
}
