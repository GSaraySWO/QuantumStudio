import {
  DEFAULT_THEME_PREFERENCE,
  LOCALE_STORAGE_KEY,
  THEME_PREFERENCES,
  THEME_STORAGE_KEY,
  isThemePreference,
} from './constants'

describe('Constantes de preferencias (design 18.3, 23.1)', () => {
  it('define exactamente light, dark y system, con system por defecto', () => {
    expect(THEME_PREFERENCES).toEqual(['light', 'dark', 'system'])
    expect(DEFAULT_THEME_PREFERENCE).toBe('system')
  })
  it('usa las dos claves de almacenamiento del diseño', () => {
    expect(THEME_STORAGE_KEY).toBe('quantum-studio.theme')
    expect(LOCALE_STORAGE_KEY).toBe('quantum-studio.locale')
  })
  it('isThemePreference acepta solo los tres valores exactos', () => {
    for (const value of THEME_PREFERENCES) expect(isThemePreference(value)).toBe(true)
    for (const value of [undefined, null, 0, true, {}, [], ['dark'], 'Dark', 'LIGHT', 'auto', '', ' system']) {
      expect(isThemePreference(value)).toBe(false)
    }
  })
})
