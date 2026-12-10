import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: "/admin/",
  plugins: [react()],
  build: {
    outDir: "dist/admin",
    emptyOutDir: true,
  },
  server: {
    host: "0.0.0.0",
    port: 5174,
    strictPort: true,
  },
})
