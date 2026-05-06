import request from '@/utils/request'
import axios from 'axios'

export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  username: string
  password: string
  phone: string
  userType: string
  adminReferrer?: string
}

export const login = (data: LoginRequest) => {
  // 直接请求Easy Mock，绕过开发环境代理
  return axios.post('https://mock.presstime.cn/mock/6959bac04f1762182ebc4c64/login', data)
}

export const register = (username: string, password: string, phone: string, userType: string, adminReferrer?: string) => {
  const data: RegisterRequest = {
    username,
    password,
    phone,
    userType,
    adminReferrer
  }
  
  // 直接请求Mock API
  return axios.post('https://mock.presstime.cn/mock/6959bac04f1762182ebc4c64/register', data)
}
