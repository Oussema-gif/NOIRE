import js from '@eslint/js'
import ts from 'typescript-eslint'
export default [
  js.configs.recommended,
  ...ts.configs.recommended,
  {
    files: ['scripts/*.mjs'],
    languageOptions: {
      globals: Object.fromEntries(
        'process IntersectionObserver window document console performance location requestAnimationFrame setTimeout clearTimeout PerformanceObserver Image URL history'
          .split(' ')
          .map((x) => [x, 'readonly']),
      ),
    },
  },
]
