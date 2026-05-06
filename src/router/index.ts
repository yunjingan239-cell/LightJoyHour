import { createRouter, createWebHashHistory } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAppStore } from '@/stores/app'
import { UserRole } from '@/types'

/** 未登录时允许访问的路径：首页、点餐、搜索、智能，以及点餐内的菜品详情 */
const isPublicPathForGuest = (path: string) => {
  if (path === '/' || path === '/homepage' || path === '/home') return true
  if (path === '/find' || path === '/ai') return true
  if (path.startsWith('/dish/')) return true
  if (path === '/contact' || path === '/online-service' || path === '/community-feedback') return true
  return false
}

const router = createRouter({
  history: createWebHashHistory('/'),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    // 1. 根路径 / 指向新首页 HomePage
    {
      path: '/',
      redirect: '/homepage'
    },
    // 2. 新首页路由
    {
      path: '/homepage',
      name: 'HomePage',
      component: () => import('@/views/HomePage/index.vue')
    },
    // 3. 点餐页路由不变
    {
      path: '/home',
      name: 'home',
      component: () => import('@/views/Home/index.vue')
    },
    // 4. 添加菜品路由
    {
      path: '/home/add',
      name: 'add-dish',
      component: () => import('@/views/Home/components/Add.vue')
    },
    {
      path: '/checkout',
      name: 'checkout',
      component: () => import('@/views/Checkout/index.vue')
    },
    {
      path: '/orders',
      name: 'orders',
      component: () => import('@/views/Orders/index.vue')
    },
    {
      path: '/orders-detail',
      name: 'orders-detail',
      component: () => import('@/views/Orders/OrderDetail.vue')
    },
    {
      path: '/orders/:id',
      name: 'order-detail',
      component: () => import('@/views/Orders/OrderDetail.vue')
    },
    {
      path: '/find',
      name: 'find',
      component: () => import('@/views/Find/index.vue')
    },
    {
      path: '/ai',
      name: 'ai',
      component: () => import('@/views/Ai/index.vue')
    },
    {
      path: '/info',
      name: 'info',
      component: () => import('@/views/Info/index.vue')
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/views/Profile/index.vue')
    },
    {
      path: '/info/system-news',
      name: 'SystemNews',
      component: () => import('@/views/Info/SystemNews.vue')
    },
    {
      path: '/settings',
      name: 'Settings',
      component: () => import('@/views/Profile/components/PersonalitySettings.vue')
    },
    {
      path: '/personal-info',
      name: 'PersonalInfo',
      component: () => import('@/views/Profile/components/Settings.vue')
    },
    {
      path: '/profile/edit',
      name: 'ProfileEdit',
      component: () => import('@/views/Profile/components/ProfileEdit.vue')
    },
    {
      path: '/notifications',
      name: 'Notifications',
      component: () => import('@/views/Profile/components/NotificationSettings.vue')
    },
    {
      path: '/account-security',
      name: 'AccountSecurity',
      component: () => import('@/views/Profile/components/AccountSecurity.vue')
    },
    {
      path: '/manage',
      name: 'Manage',
      component: () => import('@/views/Manage/index.vue')
    },
    {
      path: '/manage/add-note',
      name: 'AddNote',
      component: () => import('@/views/Manage/components/food/components/add-note.vue')
    },
    {
      path: '/manage/add-dish',
      name: 'AddDish',
      component: () => import('@/views/Manage/components/food/components/add-dish.vue')
    },
    {
      path: '/manage/edit-dish/:id',
      name: 'EditDish',
      component: () => import('@/views/Manage/components/food/components/add-dish.vue')
    },
    {
      path: '/manage/note/:id',
      name: 'NoteDetail',
      component: () => import('@/views/Manage/components/food/components/note-detail.vue')
    },
    {
      path: '/manage/note/local/:id',
      name: 'LocalNoteDetail',
      component: () => import('@/views/Manage/components/food/components/local-note-detail.vue')
    },
    {
      path: '/meal-plan',
      name: 'MealPlan',
      component: () => import('@/views/Profile/components/serve/MealPlan.vue')
    },
    {
      path: '/health-report',
      name: 'HealthReport',
      component: () => import('@/views/Profile/components/serve/HealthReport.vue')
    },
    {
      path: '/favorites',
      name: 'Favorites',
      component: () => import('@/views/Profile/components/serve/Favorites.vue')
    },
    {
      path: '/coupons',
      name: 'Coupons',
      component: () => import('@/views/Profile/components/serve/Coupons.vue')
    },
    {
      path: '/contact',
      name: 'Contact',
      component: () => import('@/views/Profile/components/serve/ContactMerchant.vue')
    },
    {
      path: '/online-service',
      name: 'OnlineService',
      component: () => import('@/views/Profile/components/serve/CustomerService.vue')
    },
    {
      path: '/community-feedback',
      name: 'CommunityFeedback',
      component: () => import('@/views/Profile/components/serve/CommunityFeedback.vue')
    },
    {
      path: '/open-shop',
      name: 'Shop',
      component: () => import('@/views/Profile/components/more/Shop.vue')
    },
    {
      path: '/about',
      name: 'About',
      component: () => import('@/views/Profile/components/more/About.vue')
    },
    {
      path: '/help',
      name: 'Help',
      component: () => import('@/views/Profile/components/more/Help.vue')
    },
    {
      path: '/terms',
      name: 'Service',
      component: () => import('@/views/Profile/components/more/Service.vue')
    },
    {
      path: '/info/publish',
      name: 'Publish',
      component: () => import('@/views/Info/Publish.vue')
    },
    {
      path: '/dish/:name',
      name: 'DishDetail',
      component: () => import('@/views/Home/components/DishDetail.vue')
    }
  ]
})

router.beforeEach((to, from, next) => {
  const appStore = useAppStore()

  if (!appStore.isAuthenticated && !isPublicPathForGuest(to.path)) {
    ElMessage.warning('您还没有登录，请先登录')
    next({ path: '/homepage', replace: true })
    return
  }

  const canAccessManage =
    appStore.currentRole === UserRole.MERCHANT ||
    appStore.currentRole === UserRole.ADMIN
  const isMerchantOnlyRoute =
    to.path.startsWith('/manage') || to.path === '/info/publish'
  if (isMerchantOnlyRoute && !canAccessManage) {
    next({ path: '/homepage', replace: true })
    return
  }
  next()
})

export default router