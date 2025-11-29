import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: "/party-planner-pro/", // Importante: O nome do seu repositório no GitHub deve ser igual a este
  define: {
    'process.env': process.env
  }
})