import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'ES2020',
    outDir: 'build',
    sourcemap: false,
    // ✅ OPTIMIZED: Aggressive code splitting
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // Vendor chunks
          if (id.includes('node_modules')) {
            if (id.includes('motion')) return 'vendor-motion';
            if (id.includes('recharts')) return 'vendor-recharts';
            if (id.includes('radix-ui')) return 'vendor-radix';
            if (id.includes('react')) return 'vendor-react';
            return 'vendor-common';
          }
          // Page chunks
          if (id.includes('pages/')) {
            const match = id.match(/pages\/(\w+)/);
            if (match) return `page-${match[1]}`;
          }
        },
      },
    },
    cssCodeSplit: true,
    minify: 'esbuild', // ✅ Use esbuild instead of terser (faster)
    // ✅ Increase chunk size warning threshold
    chunkSizeWarningLimit: 600,
  },
  server: {
    port: 3000,
    open: true,
    // ✅ Performance headers
    headers: {
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=31536000', // 1 year for assets
    },
    middlewareMode: false,
  },
  // ✅ Optimize dependencies
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'motion/react',
      'recharts',
      '@radix-ui/react-dialog',
      '@radix-ui/react-dropdown-menu',
    ],
  },
});