import { defineConfig } from 'tsup'

// Two builds that run side by side. Each cleans only its own files, so neither deletes the other's.
export default defineConfig([
    // React: '@olilm/components'
    {
        entry: { index: 'src/index.ts' },
        format: ['esm', 'cjs'],
        dts: true,
        clean: ['index.*'],
        external: ['react', 'react-dom', 'react/jsx-runtime'],
        banner: { js: '"use client";' },
        esbuildOptions(options) {
            options.jsx = 'automatic'
        },
    },
    // Vue: '@olilm/components/vue'. No "use client" banner: Vue has no use for it, and Vite warns about it.
    {
        entry: { vue: 'src/vue/index.ts' },
        format: ['esm', 'cjs'],
        dts: true,
        clean: ['vue.*'],
        external: ['vue'],
    },
])
