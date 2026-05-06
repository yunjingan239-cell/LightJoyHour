import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import { useAppStore } from '@/stores/app';
import { useCartStore } from '@/stores/cart';
import { useFavoriteStore } from '@/stores/favorite';

// 整合ElementPlus
import ElementPlus from 'element-plus';
// @ts-ignore 汉化
import zhCn from 'element-plus/dist/locale/zh-cn.mjs';


// 导入Element Plus相关依赖
import 'element-plus/dist/index.css'

// 样式文件, elemen-plus样式在index.scss之前导入，确保自定义样式可以覆盖
import '@/styles/index.scss';
// import '@/styles/moon.css'; // 文件已删除
// 图标
import { useElicon } from '@/utils/setGlobal';

// 第一步：先创建app实例（必须先定义，后使用）
const app = createApp(App);
const pinia = createPinia();

// 第二步：注册所有插件（顺序不分先后，只要在app创建后、mount前即可）
app.use(pinia); // 注册Pinia
useAppStore().initializeAuth(); // 恢复登录态与 currentRole（底部导航等依赖）
useCartStore().initialize(); // 初始化购物车
useFavoriteStore().initialize(); // 初始化收藏
app.use(router); // 注册路由
app.use(ElementPlus, { locale: zhCn }); // 注册Element Plus（带中文语言包）

// 添加路由错误处理
router.onError((error: Error) => {
  console.error('路由错误:', error);
});

// 全局注册图标'ele-'开头 (样式在index.scss中)
useElicon(app);

// 第三步：最后挂载应用
app.mount('#app');