import request from '@/api/request'

// 获取管理数据总览
export const getDashboardData = () => {
  return request({
    url: '/admin/dashboard',
    method: 'get'
  })
}

// 数据类型定义
export interface OverviewData {
  totalUsers: number
  todayActiveUsers: number
  todayOrders: number
  todaySales: number
}

export interface ActiveTrend {
  daily: number[]
  weekly: number[]
}

export interface DashboardResponse {
  overview: OverviewData
  activeTrend: ActiveTrend
}
