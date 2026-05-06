// 用户信息工具函数

export interface UserInfo {
  nickname: string
  avatar: string
  email: string
  bio: string
  gender: string
  birthday: string
}

// 默认用户信息
const defaultUserInfo: UserInfo = {
  nickname: '我',
  avatar: '',
  email: '',
  bio: '',
  gender: '',
  birthday: ''
}

// 获取用户信息
export const getUserInfo = (): UserInfo => {
  const savedData = localStorage.getItem('my_app_user_info')
  if (savedData) {
    try {
      const parsed = JSON.parse(savedData)
      return {
        ...defaultUserInfo,
        ...parsed
      }
    } catch {
      return { ...defaultUserInfo }
    }
  }
  return { ...defaultUserInfo }
}

// 获取用户昵称
export const getUserName = (): string => {
  return getUserInfo().nickname || '我'
}

// 获取用户头像
export const getUserAvatar = (): string => {
  return getUserInfo().avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${getUserName()}`
}
