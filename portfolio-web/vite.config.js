import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Sitio 100% estático: `npm run build` deja todo en dist/ (se sirve con
// cualquier hosting estático o con el Dockerfile incluido).
// base './' => los assets se resuelven relativos, el sitio funciona en la raíz
// de un dominio o dentro de una subcarpeta sin recompilar.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: { host: '127.0.0.1', port: 4000 },
})
