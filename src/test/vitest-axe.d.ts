import 'vitest'
import type { AxeMatchers } from 'vitest-axe/matchers'

declare module 'vitest' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- extensión de tipos requerida por vitest-axe
  interface Assertion extends AxeMatchers {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- extensión de tipos requerida por vitest-axe
  interface AsymmetricMatchersContaining extends AxeMatchers {}
}
