import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// prototype will be served at https://eca-id.github.io/prototype/
export default defineConfig({
  base: '/prototype/',
  plugins: [react(), tailwindcss()],
})
