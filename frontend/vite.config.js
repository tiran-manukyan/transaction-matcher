// vite.config.ts
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '')

    // default when running on your host: backend on localhost:8080
    const proxyTarget = env.VITE_API_PROXY_TARGET || 'http://localhost:8080'

    return {
        plugins: [react()],
        server: {
            allowedHosts: true,
            port: 3000,
            strictPort: true,
            proxy: {
                '/api': {
                    target: proxyTarget,   // <— switches per env
                    changeOrigin: true,
                    secure: false,
                },
            },
        },
        preview: {
            port: 3000,
            strictPort: true,
        },
        resolve: {
            alias: { '@': resolve(__dirname, 'src') },
        },
    }
})
