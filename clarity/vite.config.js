import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Vite = the tool that runs your app while you code (npm run dev)
// and packs it up for the internet (npm run build).
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
