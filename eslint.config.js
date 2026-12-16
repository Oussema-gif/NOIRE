import js from '@eslint/js'
import ts from 'typescript-eslint'
export default [
  js.configs.recommended, ...ts.configs.recommended,
  { files: ['scripts/*.mjs'], languageOptions: { globals: Object.fromEntries('process window document console performance location requestAnimationFrame setTimeout PerformanceObserver Image URL history'.split(' ').map(x=>[x,'readonly'])) } },
]
