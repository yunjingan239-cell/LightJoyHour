import { defineStore } from 'pinia'
import { ref } from 'vue'
import { UserRole } from '@/types'

export const useAppStore = defineStore('app', () => {
  // 状态
  const currentRole = ref<UserRole>(UserRole.CUSTOMER)
  const isAuthenticated = ref(false)
  const user = ref<any>(null)
  const token = ref('')

  // 方法
  const setRole = (role: UserRole) => {
    currentRole.value = role
    // 保存到localStorage
    localStorage.setItem('currentRole', role)
    if (user.value) {
      user.value.role = role
      localStorage.setItem('user', JSON.stringify(user.value))
    }
  }

  const getRole = () => currentRole.value

  const setAuth = (authStatus: boolean) => {
    isAuthenticated.value = authStatus
  }

  const setUser = (userData: any) => {
    user.value = userData
  }

  const setToken = (tokenValue: string) => {
    token.value = tokenValue
  }

  const login = (userData: any, userRole: UserRole, tokenValue: string) => {
    user.value = userData
    currentRole.value = userRole
    token.value = tokenValue
    isAuthenticated.value = true
    
    // 同时更新localStorage
    localStorage.setItem('token', tokenValue)
    localStorage.setItem('user', JSON.stringify(userData))
    localStorage.setItem('isAuthenticated', 'true')
    localStorage.setItem('currentRole', userRole)
  }

  const logout = () => {
    user.value = null
    currentRole.value = UserRole.CUSTOMER
    token.value = ''
    isAuthenticated.value = false
    
    // 清除localStorage
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('isAuthenticated')
    localStorage.removeItem('currentRole')
  }

  // 初始化时从localStorage恢复状态
  const initializeAuth = () => {
    const savedToken = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')
    const savedAuth = localStorage.getItem('isAuthenticated')
    const savedRole = localStorage.getItem('currentRole')
    
    // 优先从本地存储恢复角色
    if (savedRole) {
      currentRole.value = savedRole as UserRole
    }
    
    if (savedToken && savedUser && savedAuth === 'true') {
      try {
        token.value = savedToken
        user.value = JSON.parse(savedUser)
        isAuthenticated.value = true
        if (user.value?.role) {
          currentRole.value = user.value.role
        } else if (savedRole) {
          user.value = { ...user.value, role: savedRole }
        }
      } catch (error) {
        console.error('恢复用户状态失败:', error)
        logout()
      }
    }
  }

  return {
    // 状态
    currentRole,
    isAuthenticated,
    user,
    token,
    
    // 方法
    setRole,
    getRole,
    setAuth,
    setUser,
    setToken,
    login,
    logout,
    initializeAuth
  }
})
