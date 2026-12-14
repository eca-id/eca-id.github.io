import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// prototype is now the main site at https://eca-id.github.io/
export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
})
