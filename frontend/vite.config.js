import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [ tailwindcss(),react()],
  // Sub-path the app is served from. "/" for local dev and Docker;
  // the GitHub Pages workflow sets VITE_BASE=/<repo-name>/.
  base: process.env.VITE_BASE || '/',
})
