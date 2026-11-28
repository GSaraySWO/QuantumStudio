import fc from 'fast-check'
import { colorSchemeMock } from '@/test/colorSchemeMock'
import { applyThemeToDocument, readSystemPrefersDark, resolveTheme } from './theme'

describe('resolveTheme (design 23.1)', () => {
  it('light y dark ignoran el sistema; system lo sigue', () => {
    fc.assert(
      fc.property(fc.boolean(), (sys) => {
        expect(resolveTheme('light', sys)).toBe('light')
        expect(resolveTheme('dark', sys)).toBe('dark')
        expect(resolveTheme('system', sys)).toBe(sys ? 'dark' : 'light')
      }),
    )
  })
  it('sin matchMedia el sistema se resuelve como claro', () => {
    colorSchemeMock({ api: 'absent' })
    expect(readSystemPrefersDark()).toBe(false)
    expect(resolveTheme('system', readSystemPrefersDark())).toBe('light')
  })
  it('lee la preferencia del sistema cuando existe', () => {
    colorSchemeMock({ dark: true })
    expect(readSystemPrefersDark()).toBe(true)
  })
  it('un matchMedia que lanza se trata como claro', () => {
    window.matchMedia = (() => {
      throw new Error('boom')
    }) as typeof window.matchMedia
    expect(readSystemPrefersDark()).toBe(false)
  })
})

describe('applyThemeToDocument (design 23.4)', () => {
  const root = document.documentElement
  afterEach(() => {
    root.classList.remove('dark')
    delete root.dataset.theme
    root.style.colorScheme = ''
  })
  it('cambia clase, data-theme y color-scheme juntos', () => {
    applyThemeToDocument('dark')
    expect(root.classList.contains('dark')).toBe(true)
    expect(root.dataset.theme).toBe('dark')
    expect(root.style.colorScheme).toBe('dark')
    applyThemeToDocument('light')
    expect(root.classList.contains('dark')).toBe(false)
    expect(root.dataset.theme).toBe('light')
    expect(root.style.colorScheme).toBe('light')
  })
  it('es idempotente', () => {
    applyThemeToDocument('dark')
    applyThemeToDocument('dark')
    expect(root.className.split(' ').filter((c) => c === 'dark')).toHaveLength(1)
    expect(root.dataset.theme).toBe('dark')
  })
})
