import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Use relative file paths, because GitHub Pages serves the site from a
  // subfolder (/ProbPrac/) instead of the top of the domain.
  base: './',
})
