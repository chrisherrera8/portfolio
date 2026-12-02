import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ command }) => ({
  plugins: [tailwindcss(), react()],
  // GitHub Pages serves the built site from /portfolio/; dev runs at the root
  base: command === 'build' ? '/portfolio/' : '/',
  build: {
    outDir: 'dist',
  },
}))
