import { defineConfig } from 'tsup'

// Builds that run side by side. Each cleans only its own files, so none deletes another's.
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
    // Framework-neutral helpers: '@olilm/components/helpers'
    {
        entry: { helpers: 'src/helpers.ts' },
        format: ['esm', 'cjs'],
        dts: true,
        clean: ['helpers.*'],
    },
    // three.js helpers: '@olilm/components/three'. three and meshoptimizer are the user's own
    // (optional peer dependencies), never bundled: one copy of three per page.
    {
        entry: { three: 'src/three.ts' },
        format: ['esm', 'cjs'],
        dts: true,
        clean: ['three.*'],
        external: [/^three(\/.*)?$/, 'meshoptimizer'],
    },
])
