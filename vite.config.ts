import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  // GitHub Pages serves the site from /Knotting-Up/; set BASE_PATH to build for another path.
  // `npm run dev` stays at the root.
  base: command === 'build' || isPreview ? (process.env.BASE_PATH ?? '/Knotting-Up/') : '/',
  plugins: [react(), tailwindcss()],
}))
