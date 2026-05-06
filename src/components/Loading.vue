<script setup lang='ts' name="Loading"> 
 import { ref } from 'vue'; 
 
 // 定义组件属性 
 interface Props { 
   // 是否显示 
   visible?: boolean 
   // 目标容器选择器或ID，用于局部加载效果 
   target?: string 
   // 是否全屏显示 
   fullscreen?: boolean 
   // 加载模式：'cover'覆盖整个容器 | 'overlay'浮层覆盖 
   mode?: 'cover' | 'overlay' 
 } 
 
 // 设置默认属性 
 const props = withDefaults(defineProps<Props>(), { 
   visible: true, 
   target: '', 
   fullscreen: true, 
   mode: 'cover' 
 }) 
 </script> 
 
 <template> 
   <!-- 全屏加载 --> 
   <div v-if="props.visible && props.fullscreen" class="loading-container loading-fullscreen"> 
     <div class="loading-spinner"> 
       <div class="spinner-circle"></div> 
     </div> 
     <div class="loading-text">加载中...</div> 
   </div> 
   
   <!-- 局部覆盖模式 --> 
   <div v-else-if="props.visible && !props.fullscreen && props.mode === 'cover'" class="loading-container loading-local"> 
     <div class="loading-spinner"> 
       <div class="spinner-circle"></div> 
     </div> 
     <div class="loading-text">加载中...</div> 
   </div> 
   
   <!-- 浮层模式 - 只覆盖内容区域 --> 
   <div v-else-if="props.visible && !props.fullscreen && props.mode === 'overlay'" class="loading-container loading-overlay"> 
     <div class="loading-spinner"> 
       <div class="spinner-circle"></div> 
     </div> 
     <div class="loading-text">加载中...</div> 
   </div> 
 </template> 
 
 <style scoped> 
 /* 全屏加载样式 */ 
 .loading-fullscreen { 
   position: fixed; 
   top: 0; 
   left: 0; 
   right: 0; 
   bottom: 0; 
   width: 100vw; 
   height: 100vh; 
   display: flex; 
   flex-direction: column; 
   justify-content: center; 
   align-items: center; 
   background-color: rgba(255, 255, 255, 0.8); 
   z-index: 9999; 
   margin: 0; 
   padding: 0; 
   box-sizing: border-box; 
 } 
 
 /* 局部加载样式 */ 
 .loading-local { 
   position: absolute; 
   top: 0; 
   left: 0; 
   right: 0; 
   bottom: 0; 
   width: 100%; 
   height: 100%; 
   display: flex; 
   flex-direction: column; 
   justify-content: center; 
   align-items: center; 
   background-color: rgba(255, 255, 255, 0.9); 
   z-index: 100; 
   margin: 0; 
   padding: 0; 
   box-sizing: border-box; 
   border-radius: inherit; 
 } 
 
 /* 浮层加载样式 - 只覆盖内容区域 */ 
 .loading-overlay { 
   position: absolute; 
   top: 0;    /* 从顶部开始 */ 
   left: 0; 
   right: 0; 
   bottom: 0; 
   display: flex; 
   flex-direction: column; 
   justify-content: center; 
   align-items: center; 
   z-index: 100; 
   margin: 0; 
   padding: 0; 
   box-sizing: border-box; 
   border-radius: 12px; 
 } 
 
 .loading-spinner { 
   width: 32px; 
   height: 32px; 
   margin-bottom: 12px; 
   position: relative; 
 } 
 
 .loading-local .loading-spinner { 
   width: 28px; 
   height: 28px; 
   margin-bottom: 8px; 
 } 
 
 .loading-overlay .loading-spinner { 
   width: 24px; 
   height: 24px; 
   margin-bottom: 6px; 
 } 
 
 .spinner-circle { 
   width: 100%; 
   height: 100%; 
   border: 3px solid rgba(127, 184, 163, 0.3); 
   border-top-color: #7FB8A3; 
   border-radius: 50%; 
   animation: spin 1s linear infinite; 
 } 
 
 .loading-local .spinner-circle { 
   border: 2px solid rgba(127, 184, 163, 0.3); 
   border-top-color: #7FB8A3; 
 } 
 
 .loading-overlay .spinner-circle { 
   border: 2px solid rgba(127, 184, 163, 0.3); 
   border-top-color: #7FB8A3; 
 } 
 
 .loading-text { 
   font-size: 14px; 
   color: #928DA8; 
   font-weight: 500; 
 } 
 
 .loading-local .loading-text { 
   font-size: 12px; 
   color: #928DA8; 
   font-weight: 400; 
 } 
 
 .loading-overlay .loading-text { 
   font-size: 11px; 
   color: #928DA8; 
   font-weight: 400; 
 } 
 
 @keyframes spin { 
   to { transform: rotate(360deg); } 
 } 
 </style> 
