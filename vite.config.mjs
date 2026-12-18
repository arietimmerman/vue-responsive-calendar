import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue2'
import pkg from './package.json' with { type: 'json' }

export default defineConfig(({ mode, command }) => {
  const demo = mode === 'demo'
  return {
    plugins: [vue()],
    define: { VERSION: JSON.stringify(pkg.version), 'process.env.NODE_ENV': JSON.stringify(command === 'build' ? 'production' : 'development') },
    build: {
      emptyOutDir: !demo,
      lib: {
        entry: demo ? 'src/demo/index.js' : 'src/index.js',
        name: 'VueResponsiveCalendar',
        formats: demo ? ['iife'] : ['umd', 'cjs'],
        fileName: format => 'vue-responsive-calendar.' + ({
          iife: 'demo.browser', umd: 'browser', cjs: 'common'
        })[format] + '.js',
        cssFileName: 'vue-responsive-calendar'
      },
      rollupOptions: { output: { exports: 'named' } }
    }
  }
})
