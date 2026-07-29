import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    dedupe: ["react", "react-dom"],
    tsconfigPaths: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules')) {
            if (id.includes('react')) {
              return 'react-vendor';
            }
            if (id.includes('lucide-react')) {
              return 'lucide-react';
            }
            if (id.includes('@radix-ui')) {
              return 'ui-components';
            }
            if (id.includes('@hookform/resolvers') ||
                id.includes('react-hook-form') ||
                id.includes('class-variance-authority') ||
                id.includes('clsx') ||
                id.includes('tailwind-merge') ||
                id.includes('tw-animate-css') ||
                id.includes('cmdk') ||
                id.includes('sonner') ||
                id.includes('vaul') ||
                id.includes('date-fns') ||
                id.includes('zod') ||
                id.includes('react-day-picker') ||
                id.includes('recharts') ||
                id.includes('embla-carousel-react') ||
                id.includes('react-resizable-panels') ||
                id.includes('input-otp')) {
              return 'utils';
            }
            if (id.includes('mongodb') || id.includes('better-sqlite3')) {
              return 'databases';
            }
          }
          // Vendor chunks
          if (['react', 'react-dom', 'react-router-dom'].some(dep => id.includes(`node_modules/${dep}`))) {
            return 'vendors';
          }
        },
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]'
      }
    },
    chunkSizeWarningLimit: 1000
  },
  define: {
    "process.env": {},
  },
});