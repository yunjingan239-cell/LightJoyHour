// src/api/admin/menu.ts
import request from '@/api/request'

export interface MenuData {
  id: number
  menuId: string
  menuName: string
  category: string
  price: number
  status: string
}

export interface MenuResponse {
  code: number
  message: string
  data: {
    menus: MenuData[]
  }
}

export interface MenuDetail {
  id: number
  menuId: string
  menuName: string
  category: string
  price: number
  status: 'onSale' | 'outOfStock' | 'discontinued' // 假设有这些状态
  image?: string
  desc?: string
  description?: string
  tags?: string[]
  monthSales?: number
  nutrition?: {
    calories: number
    protein: number
    fat: number
    carbohydrate: number
  }
  comments?: {
    userName: string
    avatar: string
    rating: number
    content: string
  }[]
  salesVolume?: string
  reviews?: {
    total: number
    list: {
      id: number
      userName: string
      avatar: string
      rating: number
      content: string
    }[]
  }
}

export interface MenuListResponse {
  code: number
  message: string
  data: {
    menus: MenuDetail[]
    total?: number // 可能需要总数用于分页
  }
}

// 获取菜单列表
export const getMenuData = async (): Promise<MenuListResponse> => {
  try {
    const response = await request.get('/admin/menu/list')
    return response
  } catch (error) {
    throw error
  }
}

// 删除菜单项
export const deleteMenu = async (menuId: number | string): Promise<any> => {
  const response = await request.delete(`/admin/menu/delete/${menuId}`)
  return response
}

// // 新增菜单项
// export const addMenu = async (menuData: Omit<MenuDetail, 'id'>): Promise<any> => {
//   const response = await request.post('/admin/menu/add', menuData)
//   return response
// }

// // 更新菜单项
// export const updateMenu = async (menuId: number | string, menuData: Partial<MenuDetail>): Promise<any> => {
//   const response = await request.put(`/admin/menu/update/${menuId}`, menuData)
//   return response
// }