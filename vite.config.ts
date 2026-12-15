import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import vue from '@vitejs/plugin-vue'

// Only used by the tests: the package itself is built by tsup (tsup.config.ts).
// The demo site lives in its own project, accessible-creative-components-site.
export default defineConfig({
  plugins: [react(), vue()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
})
