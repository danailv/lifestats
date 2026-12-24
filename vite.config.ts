import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative URLs, so the build works at a domain root or in a subfolder.
  base: './',
  plugins: [react(), tailwindcss()],
})
