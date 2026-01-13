import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react({
      // React plugin configuration
      // Vite doesn't perform TypeScript type checking - that's handled by tsc
      // This build will only fail on actual syntax/runtime errors, not type errors
      babel: {
        plugins: [],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    // Continue build even if there are type errors (Vite will still check types)
    // This is useful for production builds where we want to proceed despite minor type issues
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          redux: ['react-redux', '@reduxjs/toolkit'],
        },
      },
      // Suppress warnings that might cause build to fail
      onwarn(warning, warn) {
        // Suppress TypeScript-related warnings during build
        if (warning.code === 'UNUSED_EXTERNAL_IMPORT') return
        if (warning.code === 'CIRCULAR_DEPENDENCY') return
        // Use default warning handler for other warnings
        warn(warning)
      },
    },
    // Increase chunk size warning limit
    chunkSizeWarningLimit: 1000,
  },
})

