import js from '@eslint/js'
import globals from 'globals'
import prettier from 'eslint-config-prettier'

export default [
  { ignores: ['dist/', 'coverage/', 'node_modules/'] },
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    // esbuild compiles JSX with the classic runtime, which emits React.createElement,
    // so every .jsx file needs the React import even though ESLint never sees it used.
    // Components used only in JSX (e.g. <Timer />) are tracked by core and need no help.
    files: ['**/*.jsx'],
    rules: { 'no-unused-vars': ['error', { varsIgnorePattern: '^React$' }] },
  },
  prettier,
]
