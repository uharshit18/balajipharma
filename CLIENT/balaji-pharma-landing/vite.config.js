import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Pre-render build: bundle CommonJS-only packages so Node can import them by name.
  ssr: { noExternal: ['react-helmet-async'] },
})
