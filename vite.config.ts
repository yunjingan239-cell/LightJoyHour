import { fileURLToPath, URL } from 'node:url'
// 1.+++++++ 导入 loadEnv
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

// // export default defineConfig({
// 2. +++++++ 向 defineConfig 传递对象改为传递方法，返回配置对象
export default defineConfig(({ mode }) => {
  // mode: 获取 --mode 指定的模式，process.cwd()(项目根目录
  // 下面 `env` 相当于 `import.meta.env`
  const env = loadEnv(mode, process.cwd());
  return {
    // 开发服务器选项
    server: {
      open: true, //启动服务时自动打开浏览器访问
      port: 8888, //端口号，如果端口号被占用，会自动提升1
      hmr: {
        overlay: false // 禁用 HMR 错误覆盖层
      },
      proxy: {
        // '/dev-api': { // 匹配 /dev-api 开头的请求,
        [env.VITE_APP_BASE_API]: { // 引用变量作为key时，要加中括号[]
          // 目标服务器
          //target: 'https://mock.cdp.edu.cn/mock/64c4352e1686aae6a3f6db6509d/vue3-project',
          target: env.VITE_APP_SERVICE_URL,
          // 开启代理
          changeOrigin: true,
          // 将 /dev-api 替换为 '',也就是 /dev-api 会移除
          // rewrite: (path) => path.replace(/^dev-api/, ''),
          rewrite: path => path.replace(new RegExp(`^${env.VITE_APP_BASE_API}`), '')
        },
        // 扣子智能体API代理 - 用户端
        '/coze-api': {
          target: 'https://fczrz4t779.coze.site',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/coze-api/, '')
        },
        // 扣子智能体API代理 - 商家端
        '/merchant-coze-api': {
          target: 'https://ns3qzvpwn2.coze.site',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/merchant-coze-api/, '')
        }
      }
    },
    plugins: [
      vue(),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    }
  };
});

// 修改 utils/request.ts 文件配置： baseURL: import.meta.env.VITE_APP_BASE_API