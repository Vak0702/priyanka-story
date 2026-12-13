import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    // GitHub project pages live under /<repository>/; local Vite stays at /.
    // Set VITE_BASE_PATH=/ for a custom domain or another deployment path.
    base: env.VITE_BASE_PATH || (mode === 'production' ? '/priyanka-story/' : '/'),
    plugins: [react()],
  }
})
