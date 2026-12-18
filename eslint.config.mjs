import next from 'eslint-config-next/core-web-vitals'
import typescript from 'eslint-config-next/typescript'

const noExportAll = {
  selector: 'ExportAllDeclaration',
  message: 'Перечислите экспорт поимённо.',
}

const config = [
  { ignores: ['.next/**', 'next-env.d.ts', 'data/**', 'playwright-report/**', 'test-results/**'] },
  ...next,
  ...typescript,
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      'no-restricted-syntax': ['error', noExportAll],
    },
  },
  {
    files: ['common/**/*.ts'],
    rules: { 'no-restricted-globals': ['error', 'window', 'document', 'process'] },
  },
]

export default config
