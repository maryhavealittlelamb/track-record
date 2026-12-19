import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Must match the GitHub repo name so GitHub Pages finds the built files.
  base: '/track-record/',
  build: { chunkSizeWarningLimit: 2000 },
})
