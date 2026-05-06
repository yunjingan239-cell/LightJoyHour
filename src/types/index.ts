export enum UserRole {
  Guest = 'guest',
  CUSTOMER = 'customer',
  ADMIN = 'admin',
  MERCHANT = 'merchant'
}

export type TabKey = 'order' | 'merchant'

export interface Category {
  id: string
  name: string
}

export interface Dish {
  id: number
  categoryId: string
  name: string
  desc: string
  price: number
  image: string
  tags?: string[]
  salesVolume?: string
  nutrition?: {
    calories: string
    protein: string
    fat: string
    carbs: string
  }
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

export interface Shop {
  name: string
  businessHours: string
  takeMode: string
}
