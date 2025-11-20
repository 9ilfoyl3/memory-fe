import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
  ],
  
  // 路径别名
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  
  // 开发服务器配置
  server: {
    port: 3000,
    host: true,
    // 代理后端 API
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  
  // 构建配置
  build: {
    outDir: 'dist',
    sourcemap: true,
    // 使用 Terser 进行更好的压缩
    minify: 'terser',
    terserOptions: {
      compress: {
        // 生产环境移除 console
        drop_console: true,
        drop_debugger: true,
        // 移除未使用的代码
        pure_funcs: ['console.log', 'console.info', 'console.debug', 'console.trace'],
        // 优化选项
        passes: 2,
      },
      format: {
        // 移除注释
        comments: false,
      },
    },
    // 设置 chunk 大小警告限制
    chunkSizeWarningLimit: 1000,
    // 启用 CSS 代码分割
    cssCodeSplit: true,
    // 构建目标
    target: 'esnext',
    // 代码分割策略和 Rollup 配置
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // React 核心库
          if (id.includes('node_modules/react') || 
              id.includes('node_modules/react-dom') || 
              id.includes('node_modules/react-router-dom')) {
            return 'react-vendor';
          }
          
          // UI 和动画库
          if (id.includes('node_modules/framer-motion') || 
              id.includes('node_modules/lucide-react') ||
              id.includes('node_modules/@radix-ui')) {
            return 'ui-vendor';
          }
          
          // 数据管理库
          if (id.includes('node_modules/axios') || 
              id.includes('node_modules/swr') || 
              id.includes('node_modules/zustand')) {
            return 'data-vendor';
          }
          
          // 其他 node_modules 依赖
          if (id.includes('node_modules')) {
            return 'vendor';
          }
        },
        // 优化输出文件名
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
      },
      // 启用 Rollup 的 treeshaking
      treeshake: {
        moduleSideEffects: false,
      },
    },
  },
  
  // 优化依赖预构建配置
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'framer-motion',
      'zustand',
      'axios',
      'swr',
      'lucide-react',
    ],
    // 排除不需要预构建的依赖
    exclude: [],
    // 强制预构建
    force: false,
    // esbuild 选项
    esbuildOptions: {
      target: 'esnext',
    },
  },
  
  // esbuild 配置（用于开发环境）
  esbuild: {
    // 开发环境保留 console，生产环境由 terser 处理
    drop: [],
    logOverride: {
      'this-is-undefined-in-esm': 'silent',
    },
  },
})
