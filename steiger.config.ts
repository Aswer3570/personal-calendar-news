import fsd from '@feature-sliced/steiger-plugin'
import { defineConfig } from 'steiger'

export default defineConfig([
  ...fsd.configs.recommended,
  // Страница одна, поэтому большинство срезов законно используется в одном месте.
  { rules: { 'fsd/insignificant-slice': 'off' } },
])
