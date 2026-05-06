<script setup>
defineOptions({
  name: 'ai'
})

import { ref, onMounted, watch, computed } from 'vue';
import { useRoute } from 'vue-router';
import { useAppStore } from '@/stores/app';
import { UserRole } from '@/types';
import { marked } from 'marked';

// 配置 marked 选项
marked.setOptions({
  breaks: true,
  gfm: true
});

const appStore = useAppStore();
const currentRole = computed(() => appStore.currentRole);
const isMerchant = computed(() => currentRole.value === UserRole.MERCHANT);

const inputText = ref('');
const route = useRoute();
const showWelcome = ref(true); // 控制欢迎界面显示
const messages = ref([]); // 消息列表
const isLoading = ref(false); // 控制加载动画显示
const showMessage = ref({}); // 控制消息显示状态，用于过渡动画
const chatContent = ref(null); // 聊天内容区域的引用

const userAvatar = ref('');

// 获取当前用户头像
const updateLocalUserAvatar = () => {
  const savedData = localStorage.getItem('my_app_user_info');
  if (savedData) {
    try {
      const parsed = JSON.parse(savedData);
      userAvatar.value = parsed.avatar || '';
    } catch (e) {
      console.error('解析本地头像失败:', e);
    }
  }
};

// 建议问题列表
const customerQuestions = [
  { id: 1, text: '推荐一份适合减脂人群吃的主食。', icon: 'Star' },
  { id: 2, text: '减脂期，热量最低的主食是哪个？', icon: 'Food' },
  { id: 3, text: '我喜欢吃辣，有什么招牌推荐？', icon: 'HotWater' }
];

const merchantQuestions = [
  { id: 1, text: '如何优化菜单以提高利润？', icon: 'Histogram' },
  { id: 2, text: '帮我分析上个月的销售趋势。', icon: 'PieChart' },
  { id: 3, text: '我的招牌菜是什么，有什么推荐的菜品？', icon: 'Setting' }
];

const suggestedQuestions = computed(() => isMerchant.value ? merchantQuestions : customerQuestions);
const assistantName = computed(() => isMerchant.value ? '商家经营助手' : '悦享小助手');
const welcomeDesc = computed(() => isMerchant.value 
  ? '我是您的专属经营顾问<br>可以帮您分析经营数据、优化菜单配置或解答管理难题' 
  : '可以直接告诉我您的口味偏好<br>或者询问菜品的详细卡路里及营养成分');

const escapeHtml = (s) => {
  if (s == null) return ''
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** 菜名段可能为 绿豆汤 或 **绿豆汤**；与详情页按 menuName 匹配时统一去掉中间空格，避免链到错误菜或无图 */
const plainDishNameFromSegment = (segment) => {
  const trimmed = segment.trim()
  const m = trimmed.match(/^\*\*(.+?)\*\*$/)
  const raw = m ? m[1].trim() : trimmed.replace(/\*\*/g, '').trim()
  return raw.replace(/\s+/g, '')
}

/**
 * 格式化 AI 响应内容，处理 Markdown、表格、加粗链接等
 */
const parseMarkdown = (text) => {
  if (!text) return ''

  const roleLabel = isMerchant.value ? '商家' : '用户'

  // 1. 预处理：处理自定义的菜品链接逻辑（**...** 和 __...__ 两种加粗语法）
  const processBold = (match, p1) => {
    const dishName = p1.trim()
    if (!dishName) return match
    if (isMerchant.value) {
      return `<strong class="merchant-dish-text">${escapeHtml(dishName)}</strong>`
    }
    return `<a href="#/dish/${encodeURIComponent(dishName)}" class="dish-link">${escapeHtml(dishName)}</a>`
  }

  text = text.replace(/\*\*(.*?)\*\*/g, processBold)
  text = text.replace(/__(.*?)__/g, processBold)

  // 2. 使用 marked 处理标准的 Markdown (包括表格、列表等)
  let html = ''
  try {
    html = marked(text)
  } catch (e) {
    console.error('Marked parsing error:', e)
    html = text.replace(/\n/g, '<br>')
  }

  // 3. 后处理兜底：marked 可能把加粗解析成 <strong> 或 <b>，确保最终替换为期望的样式
  const replaceBoldTag = (match, tag, p1) => {
    const dishName = p1.trim()
    if (!dishName) return match
    if (isMerchant.value) {
      return `<strong class="merchant-dish-text">${escapeHtml(dishName)}</strong>`
    }
    return `<a href="#/dish/${encodeURIComponent(dishName)}" class="dish-link">${escapeHtml(dishName)}</a>`
  }

  html = html.replace(/<(strong|b)\b[^>]*>([^<]+?)<\/\1>/g, replaceBoldTag)

  // 调试日志：方便在浏览器控制台查看实际输入输出
  console.log(`[${roleLabel}] parseMarkdown input:`, text.slice(0, 200))
  console.log(`[${roleLabel}] parseMarkdown output:`, html.slice(0, 300))

  return html
};

// 发送消息的主函数
const sendMessage = async () => {
  const content = inputText.value.trim();
  if (!content) return; // 为空不发送

  // 添加用户消息
  messages.value.push({
    type: 'user',
    content: content
  });
  const userMessageIndex = messages.value.length - 1;
  showMessage.value[userMessageIndex] = true;

  // 隐藏欢迎界面
  showWelcome.value = false;

  // 清空输入框
  inputText.value = '';

  // 设置加载状态
  isLoading.value = true;

  // 滚动到底部
  scrollToBottom();

  // 添加一个空的 AI 消息占位，用于流式更新
  messages.value.push({
    type: 'ai',
    content: ''
  });
  const aiMessageIndex = messages.value.length - 1;
  showMessage.value[aiMessageIndex] = true;

  try {
    // 调用流式接口并实时更新消息内容
    await callCozeAgentStream(content, (chunk) => {
      // 这里的 chunk 是增量内容，或者完整的当前内容？
      // 根据之前的逻辑，callCozeAgent 是返回最终字符串。
      // 我们需要改写 callCozeAgent 为流式回调版本。
      messages.value[aiMessageIndex].content += chunk;
      scrollToBottom();
    });
  } catch (error) {
    console.error('调用智能体失败:', error);
    messages.value[aiMessageIndex].content = '抱歉，智能助手暂时无法响应，请稍后再试。';
    scrollToBottom();
  } finally {
    isLoading.value = false;
  }
};

// 调用扣子智能体API (流式版本)
const callCozeAgentStream = async (question, onChunk) => {
  // 根据角色选择不同的配置
  // 使用相对路径，依赖部署服务器的反向代理配置
  const config = isMerchant.value ? {
    url: "/merchant-coze-api/stream_run",
    token: "eyJhbGciOiJSUzI1NiIsImtpZCI6ImU4YjNkNjVhLTAxNmYtNDQ0Mi1iN2VmLWRlYTZjYTQzMDE0ZCJ9.eyJpc3MiOiJodHRwczovL2FwaS5jb3plLmNuIiwiYXVkIjpbIlFRa0V3SHQ2RkV3SHh0SU1KNHE2eEZocVNETE9NNk95Il0sImV4cCI6ODIxMDI2Njg3Njc5OSwiaWF0IjoxNzc3OTExNjI2LCJzdWIiOiJzcGlmZmU6Ly9hcGkuY296ZS5jbi93b3JrbG9hZF9pZGVudGl0eS9pZDo3NjM1Mjg0Njk5NjI3MTI2ODE4Iiwic3JjIjoiaW5ib3VuZF9hdXRoX2FjY2Vzc190b2tlbl9pZDo3NjM2MDcyMjkwMjY1ODU4MDgyIn0.JsNBq6czkmfwjAXHcG8q419O7u2VOL2qc47wwMrtUtd90QMSEB8mmhEi9SzfbnJDg-FKjyYRWsoyQRfbMIiiHgB3zjwvKowslRCRgAWmYU99rBJfboEUX0WNuBRtO4oZJ0UrBpomecpzK1s-MyGLOyBDh7BtW0cSj-T3YdqKeXsGdoZ3JvXnWhz4fIq30jTcg4sFvGd_6XWnPHgBt8Ke4c6AaR37c4wra-pRJx0dxraEi8vOSJeUVUuT9bYUXpHpAYtImNAPt2AFuORi3WOWksdIeiMynKwMrUBSNG0QzeP6ObrzYM5sf0Fx2bK4OOh2mYrUF1DkTVSr_9H53MlOdw",
    project_id: "7635267438103461903",
    session_id: "7PmjlknJs1IHD8n6Spkkr"
  } : {
    url: "/coze-api/stream_run",
    token: "eyJhbGciOiJSUzI1NiIsImtpZCI6ImRlZDRlNDQ5LWRhYzYtNDljOS1hYWQyLWQwNmRhMGRlOWZkZCJ9.eyJpc3MiOiJodHRwczovL2FwaS5jb3plLmNuIiwiYXVkIjpbImI2OTdYZDZOcXhZWk13ZVdBYlg3T3dMbEZCZmU4ckVWIl0sImV4cCI6ODIxMDI2Njg3Njc5OSwiaWF0IjoxNzc4MDM4MTcyLCJzdWIiOiJzcGlmZmU6Ly9hcGkuY296ZS5jbi93b3JrbG9hZF9pZGVudGl0eS9pZDo3NjI5NjY4MjI0MTQwODM2OTE4Iiwic3JjIjoiaW5ib3VuZF9hdXRoX2FjY2Vzc190b2tlbl9pZDo3NjM2NjE1ODAwNTEzNjI2MTIxIn0.mpJmvOlVGVPXOkvvOTxBYzhP_aBhmjcYjc1VrRwwQ0boe02AO0XDfxvu9iBPiR_yCZLVmhfMjljvNnjS9TqwipbAgBfwhFxyjREkyP8i9b-iFfhlIx89YnJqVaH-GxaxVFn82EjIbhnEGy_sRJ5NFGOK73gJZ2YhFBIu6wkPyeADRpdKVBRteHicfONfjlz6oIf4t2Ke-ZIFe_UGflvi0CZ4TrHBKRnUd8AK_aMVFMXJt3haplPc6GHdQ3YjOoqIe4-6D7DkmJky673sNMYn8_eC0CJ0k6u8S_ESt_Cd0_Ne13s3-jOhAQoP6bjsAp1e8Ro8STYl_ody_KcsEJ2nRQ",
    project_id: "7629663920210460708",
    session_id: "S2ekqa9SXQfcT2RYQjroy"
  };

  const headers = {
    "Authorization": `Bearer ${config.token}`,
    "Content-Type": "application/json",
    "Accept": "text/event-stream"
  };

  const res = await fetch(config.url, {
    method: "POST",
    headers,
    body: JSON.stringify({
      "content": {
        "query": {
          "prompt": [{
            "type": "text",
            "content": {
              "text": question
            }
          }]
        }
      },
      "type": "query",
      "session_id": config.session_id,
      "project_id": config.project_id
    })
  });

  if (!res.ok) {
    throw new Error(`API请求失败: ${res.status}`);
  }

  if (!res.body) {
    throw new Error('无响应数据');
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const blocks = buffer.split("\n\n");
    buffer = blocks.pop() ?? "";

    for (const block of blocks) {
      const dataLines = block
        .split("\n")
        .filter(line => line.startsWith("data:"))
        .map(line => line.slice(5).trim());

      if (dataLines.length === 0) continue;

      const dataText = dataLines.join("\n");

      try {
        const parsed = JSON.parse(dataText);
        console.log('完整响应数据:', JSON.stringify(parsed, null, 2));
        
        let chunkContent = "";

        if (parsed.content) {
          if (parsed.content.text) {
            chunkContent = parsed.content.text;
          } else if (parsed.content.answer) {
            chunkContent = parsed.content.answer;
          } else if (parsed.content.parts && Array.isArray(parsed.content.parts)) {
            parsed.content.parts.forEach(part => {
              if (part.type === 'text' && part.content && part.content.text) {
                chunkContent += part.content.text;
              }
            });
          }
        } else if (parsed.message) {
          chunkContent = parsed.message;
        } else if (parsed.text) {
          chunkContent = parsed.text;
        } else if (parsed.response) {
          chunkContent = parsed.response;
        } else if (parsed.result) {
          chunkContent = parsed.result;
        }

        console.log('提取的内容:', chunkContent);

        if (chunkContent) {
          onChunk(chunkContent);
        }
      } catch (e) {
        console.error('解析响应失败:', e, '原始数据:', dataText);
      }
    }
  }
};

// 滚动到底部
const scrollToBottom = () => {
  if (chatContent.value) {
    setTimeout(() => {
      chatContent.value.scrollTop = chatContent.value.scrollHeight;
    }, 100);
  }
};

// 选择建议问题
const selectSuggestedQuestion = (question) => {
  inputText.value = question;
  // 只填充到输入框，不立即发送
};

// 组件挂载时检查URL参数
onMounted(() => {
  updateLocalUserAvatar();
  // 监听用户信息更新事件
  window.addEventListener('user-info-updated', updateLocalUserAvatar);
  // 监听 storage 事件
  window.addEventListener('storage', (event) => {
    if (event.key === 'my_app_user_info') {
      updateLocalUserAvatar();
    }
  });

  const question = route.query.question;
  if (question) {
    inputText.value = decodeURIComponent(question);
  }
});

// 监听消息变化，自动滚动到底部
watch(messages, () => {
  if (!showWelcome.value) {
    scrollToBottom();
  }
}, { deep: true });

// 监听加载状态变化，自动滚动到底部
watch(isLoading, () => {
  if (isLoading.value) {
    scrollToBottom();
  }
});

// 监听路由参数变化
watch(() => route.query.question, (newQuestion) => {
  if (newQuestion) {
    inputText.value = decodeURIComponent(newQuestion);
  }
});
</script>

<template>
  <div class="ai-container">
    <Transition name="chat-header-slide">
      <header v-if="!showWelcome" class="chat-page-header">
        <h1 class="chat-page-title">{{ assistantName }}</h1>
      </header>
    </Transition>

    <div class="content-container">
      <transition name="welcome-fade" mode="out-in">
        <div v-if="showWelcome" key="welcome" class="welcome-container">
          <img src="../../../public//logo.png" alt="Logo" class="welcome-logo" />

          <div class="title-section">
            <h1 class="main-title">{{ assistantName }}</h1>
            <p class="description" v-html="welcomeDesc"></p>
          </div>

          <div class="suggested-questions">
            <div v-for="question in suggestedQuestions" :key="question.id" class="question-card"
              @click="selectSuggestedQuestion(question.text)">
              <el-icon class="question-icon" :style="{
                color: question.id === 1 ? '#8E84AD' : (question.id === 2 ? '#7FB8A3' : '#A88D8D')
              }">
                <component :is="`ele-${question.icon}`" />
              </el-icon>
              <span class="question-text">{{ question.text }}</span>
            </div>
          </div>
        </div>
      </transition>

      <transition name="chat-fade" mode="in-out">
        <div v-if="!showWelcome" key="chat" class="chat-container">
          <div class="chat-content" ref="chatContent">
            <div v-for="(msg, index) in messages" :key="index" :class="['message-wrapper', msg.type]">
              <div class="avatar">
                <img :src="msg.type === 'user' && userAvatar ? userAvatar : '/logo.png'" alt="Avatar" class="avatar-img" />
              </div>
              <transition name="message-fade">
                <div v-if="showMessage[index] !== false" 
                  :class="['message-bubble', { 'loading-bubble': msg.type === 'ai' && !msg.content && isLoading }]">
                  <template v-if="msg.type === 'ai' && !msg.content && isLoading">
                    <div class="loading-dots">
                      <span class="dot"></span>
                      <span class="dot"></span>
                      <span class="dot"></span>
                    </div>
                  </template>
                  <template v-else>
                    <div v-html="parseMarkdown(msg.content)"></div>
                  </template>
                </div>
              </transition>
            </div>
          </div>
        </div>
      </transition>
    </div>

    <div class="input-section">
      <input type="text" v-model="inputText" @keyup.enter="sendMessage" placeholder="输入您的问题或要求..." />
      <button class="send-button" @click="sendMessage">
        <span class="send-icon">↑</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.ai-container {
  position: absolute; /* 修改为 absolute，相对于父容器 .app 定位 */
  top: 0;
  left: 0;
  right: 0;
  bottom: 0; /* 修改为 0，因为父容器 page-content 已经排除了导航栏高度 */
  background: linear-gradient(120deg, #F4F9F7 0%, #FFFFFF 100%);
  display: flex;
  flex-direction: column;
  padding: 10px 10px 0 10px; /* 移除底部 padding-bottom，因为输入框改为绝对定位 */
  box-sizing: border-box;
  /* visible：顶部标题可从屏幕外滑入；滚动交给 .content-container / .chat-content */
  overflow: visible;
}

.ai-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  /* 🛠️ 配色优化：莫兰迪绿系晕染 */
  background:
    radial-gradient(ellipse at 20% 30%, rgba(137, 190, 167, 0.12) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 70%, rgba(164, 199, 182, 0.1) 0%, transparent 50%);
  pointer-events: none;
  z-index: 0;
}

.ai-container::after {
  content: '';
  position: absolute;
  top: 50%;
  left: -10%;
  right: -10%;
  height: 120px;
  transform: translateY(-50%);
  background:
    linear-gradient(90deg,
      transparent 0%,
      rgba(137, 190, 167, 0.1) 20%,
      rgba(164, 199, 182, 0.15) 50%,
      rgba(137, 190, 167, 0.1) 80%,
      transparent 100%);
  filter: blur(25px);
  pointer-events: none;
  z-index: 0;
  animation: flowWave 10s ease-in-out infinite;
}

@keyframes flowWave {

  0%,
  100% {
    transform: translateY(-50%) translateX(0) scaleY(1);
  }

  25% {
    transform: translateY(-50%) translateX(20px) scaleY(1.1);
  }

  50% {
    transform: translateY(-50%) translateX(-15px) scaleY(0.9);
  }

  75% {
    transform: translateY(-50%) translateX(15px) scaleY(1.05);
  }
}

/* 对话页顶部标题：从上方滑入 */
.chat-page-header {
  flex-shrink: 0;
  margin: -10px -10px 12px -10px;
  padding: 14px 20px 14px;
  text-align: center;
  background: rgba(255, 255, 255, 0.78);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(137, 190, 167, 0.14);
  box-shadow: 0 4px 18px rgba(127, 184, 163, 0.06);
  z-index: 3;
}

.chat-page-title {
  margin: 0;
  font-size: 18px;
  font-weight: 800;
  color: #2d4f3f;
  letter-spacing: 0.02em;
  font-family: "Palatino Linotype", "Book Antiqua", Palatino, serif;
}

.chat-header-slide-enter-active,
.chat-header-slide-leave-active {
  transition:
    transform 0.45s cubic-bezier(0.34, 1.2, 0.64, 1),
    opacity 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}

.chat-header-slide-enter-from,
.chat-header-slide-leave-to {
  opacity: 0;
  transform: translateY(-100%);
}

.chat-header-slide-enter-to,
.chat-header-slide-leave-from {
  opacity: 1;
  transform: translateY(0);
}

/* 内容容器 */
.content-container {
  flex: 1;
  position: relative;
  overflow: hidden;
  z-index: 1;
  min-height: 0;
}

/* 欢迎界面容器 */
.welcome-container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 40px;
}

.welcome-logo {
  width: 84px;
  height: 84px;
  object-fit: cover;
  margin-bottom: 25px;
  border-radius: 50%;
  /* 🛠️ 阴影优化：莫兰迪绿扩散阴影 */
  box-shadow: 0 8px 24px rgba(137, 190, 167, 0.25);
}

/* 聊天容器 */
.chat-container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 欢迎界面过渡动画 */
.welcome-fade-enter-active,
.welcome-fade-leave-active {
  transition: all 0.5s ease;
}

.welcome-fade-enter-from,
.welcome-fade-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

/* 消息过渡动画 */
.message-fade-enter-active,
.message-fade-leave-active {
  transition: all 0.5s ease;
}

.message-fade-enter-from,
.message-fade-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.95);
}

/* 聊天界面过渡动画 */
.chat-fade-enter-active,
.chat-fade-leave-active {
  transition: all 0.5s ease;
}

.chat-fade-enter-from,
.chat-fade-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

.title-section {
  text-align: center;
  margin-bottom: 35px;
}

.main-title {
  font-size: 26px;
  font-weight: 800;
  color: #2D4F3F;
  margin-bottom: 10px;
  font-family: "Palatino Linotype", "Book Antiqua", Palatino, serif;
}

.description {
  font-size: 14px;
  color: #6B8C7E;
  line-height: 1.6;
  margin: 0;
}

/* 建议问题 */
.suggested-questions {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 40px;
}

.question-card {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(4px);
  border: 1px solid rgba(137, 190, 167, 0.15);
  border-radius: 14px;
  padding: 15px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.question-card:hover {
  background-color: #FFFFFF;
  box-shadow: 0 4px 15px rgba(137, 190, 167, 0.15);
  transform: translateY(-2px);
}

.question-text {
  flex: 1;
  font-size: 14px;
  color: #4A6B5C;
}

.input-section {
  width: 100%;
  position: absolute;
  bottom: 50px; /* 向上移动，避开底部导航栏 */
  left: 0;
  padding: 10px 15px 15px;
  background: linear-gradient(to top, rgba(255, 255, 255, 1) 80%, rgba(255, 255, 255, 0));
  box-sizing: border-box;
  z-index: 100;
}

input {
  width: 100%;
  background-color: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(137, 190, 167, 0.2);
  padding: 14px 50px 14px 20px;
  border-radius: 25px;
  outline: none;
  font-size: 14px;
  box-sizing: border-box;
  color: #2D4F3F;
  margin-top: 0;
}

.send-button {
  position: absolute;
  right: 2px;
  top: 50%;
  transform: translateY(-50%);
  background: linear-gradient(135deg, #7FB8A3 0%, #68A08C 100%);
  color: white;
  border: none;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(107, 158, 135, 0.3);
  transition: all 0.3s ease;
  padding-top: 0;
  padding-bottom: 0;
  margin-top: -3px;
  margin-right: 15px;
}

.send-button:hover {
  filter: brightness(1.1);
  transform: translateY(-50%) scale(1.05);
}

.send-icon {
  font-size: 18px;
  font-weight: bold;
}

/* 聊天内容区域 */
.chat-content {
  flex: 1;
  padding: 10px 0 100px; /* 增加底部内边距，确保最后一条消息不被输入框遮挡 */
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* 消息包装器 */
.message-wrapper {
  display: flex;
  align-items: flex-start;
  max-width: 95%; /* 增加最大宽度，减少侧边留白 */
  z-index: 2;
}

/* 用户消息靠右 */
.message-wrapper.user {
  align-self: flex-end;
  flex-direction: row-reverse;
}

/* 头像 */
.avatar {
  width: 30px; /* 略微缩小头像 */
  height: 30px;
  border-radius: 50%;
  margin: 0 6px; /* 减小头像左右边距 */
  overflow: hidden;
  flex-shrink: 0;
  border: 1px solid rgba(137, 190, 167, 0.1);
  position: relative;
}

/* 思考指示器 */
.thinking-indicator {
  position: absolute;
  top: -2px;
  right: -2px;
  width: 12px;
  height: 12px;
  background: linear-gradient(135deg, #7FB8A3 0%, #68A08C 100%);
  border-radius: 50%;
  border: 2px solid #FFFFFF;
  animation: indicatorPulse 1.5s infinite ease-in-out;
  box-shadow: 0 2px 8px rgba(127, 184, 163, 0.4);
}

/* 头像图片 */
.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 消息气泡 */
.message-bubble {
  padding: 8px 14px;
  border-radius: 18px;
  font-size: 14px;
  line-height: 1.5;
  position: relative;
  transition: all 0.3s ease;
}

/* 加载动画气泡特化样式 */
.message-bubble.loading-bubble {
  background: rgba(255, 255, 255, 0.85) !important;
  backdrop-filter: blur(8px);
  border: 1px solid rgba(137, 190, 167, 0.2) !important;
  padding: 10px 16px;
  min-width: 60px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 15px rgba(137, 190, 167, 0.1) !important;
}

/* 优化消息内部元素的间距 */
:deep(.message-bubble p) {
  margin: 2px 0;
}

:deep(.message-bubble ul), 
:deep(.message-bubble ol) {
  margin: 4px 0;
  padding-left: 20px;
}

:deep(.message-bubble li) {
  margin: 2px 0;
}

:deep(.message-bubble h1),
:deep(.message-bubble h2),
:deep(.message-bubble h3) {
  margin: 8px 0 4px 0;
}

/* AI消息气泡：清凉白 */
.message-wrapper.ai .message-bubble {
  background-color: #FFFFFF;
  color: #2D4F3F;
  border: 1px solid rgba(137, 190, 167, 0.15);
  border-bottom-left-radius: 18px;
  box-shadow: 0 4px 12px rgba(137, 190, 167, 0.05);
  overflow-x: auto; /* 支持表格横向滚动 */
}

/* Markdown 表格样式 */
:deep(.message-bubble table) {
  width: 100%;
  border-collapse: collapse;
  margin: 10px 0;
  font-size: 12px;
  line-height: 1.4;
}

:deep(.message-bubble th),
:deep(.message-bubble td) {
  border: 1px solid rgba(137, 190, 167, 0.2);
  padding: 8px 4px;
  text-align: center;
}

:deep(.message-bubble th) {
  background-color: rgba(137, 190, 167, 0.1);
  font-weight: bold;
}

:deep(.message-bubble tr:nth-child(even)) {
  background-color: rgba(137, 190, 167, 0.02);
}

/* 商家端加粗文本样式 */
:deep(.merchant-dish-text) {
  color: #2D4F3F;
  font-weight: bold;
  text-decoration: none;
}

/* 用户消息气泡：森林绿渐变 */
.message-wrapper.user .message-bubble {
  background: linear-gradient(135deg, #7FB8A3 0%, #68A08C 100%);
  color: white;
  border-bottom-right-radius: 18px;
  box-shadow: 0 4px 15px rgba(127, 184, 163, 0.2);
}

/* 加载动画容器 */
.loading-wrapper {
  display: flex;
  align-items: flex-start;
  max-width: 80%;
  animation: fadeInUp 0.3s ease-out;
}

/* 加载中的消息气泡 */
.message-bubble.loading {
  background-color: #FFFFFF;
  border: 1px solid rgba(137, 190, 167, 0.1);
  min-width: 65px;
  min-height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px 18px;
}

/* 加载点容器 */
.loading-dots {
  display: flex;
  gap: 5px;
  align-items: center;
  justify-content: center;
  height: 12px;
}

/* 加载点 */
.loading-dots .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #7FB8A3;
  opacity: 0.4;
  animation: dotBounce 1.4s infinite ease-in-out both;
}

.loading-dots .dot:nth-child(1) {
  animation-delay: -0.32s;
}

.loading-dots .dot:nth-child(2) {
  animation-delay: -0.16s;
}

.loading-dots .dot:nth-child(3) {
  animation-delay: 0s;
}


/* 动画定义 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes dotBounce {
  0%, 60%, 100% {
    transform: translateY(0);
    opacity: 0.7;
  }
  30% {
    transform: translateY(-6px);
    opacity: 1;
  }
}


@keyframes indicatorPulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.7;
  }
}

/* 菜品链接样式（v-html 注入内容需 :deep）；仅用户端生效 */
:deep(.dish-link) {
  color: #4A9B7F;
  font-weight: 600;
  text-decoration: underline;
  text-decoration-color: rgba(74, 155, 127, 0.5);
  text-underline-offset: 3px;
  border-bottom: none;
  background-color: transparent;
  padding: 0;
  border-radius: 0;
  cursor: pointer;
  transition: all 0.2s ease;
}

:deep(.dish-link:hover) {
  color: #2D7A5F;
  text-decoration-color: #2D7A5F;
  text-underline-offset: 4px;
}

:deep(.dish-link:active) {
  color: #1E5C46;
  text-decoration-color: #1E5C46;
}
</style>