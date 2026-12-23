import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // The login buttons show only when their keys are set in Vercel (api/_auth.js reads the same names).
  define: {
    __GOOGLE_LOGIN__: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    __FACEBOOK_LOGIN__: Boolean(process.env.FACEBOOK_CLIENT_ID && process.env.FACEBOOK_CLIENT_SECRET),
  },
  // Pre-render build: bundle CommonJS-only packages so Node can import them by name.
  ssr: { noExternal: ['react-helmet-async'] },
})
