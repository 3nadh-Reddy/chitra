import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // The API runs on http://localhost:5094 (see backend launchSettings.json).
    proxy: { '/api': 'http://localhost:5094' },
  },
})
