import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

// Leave static recordings in the deploy root. Use the same URLs in dev.
const mediaDir = fileURLToPath(new URL('./media/', import.meta.url))
export default defineConfig({
  root: 'src',
  base: './',
  resolve: { alias: { '/media/': mediaDir } },
  build: { outDir: '../site', emptyOutDir: true, modulePreload: false }
})
