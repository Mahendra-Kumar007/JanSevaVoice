import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'

const realRoot = fs.realpathSync(process.cwd())

export default defineConfig({
  root: realRoot,
  plugins: [react()],
  server: {
    port: 5173,
    host: '127.0.0.1',
  }
})