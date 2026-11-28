import type {
  Locale,
  LocaleInfo,
  MessageDescriptor,
  ResolvedTheme,
  ThemePreference,
  UserPreferences,
  ValidationIssue,
} from '@/types'
import { LOCALES } from '@/i18n/locales'
import { THEME_PREFERENCES } from '@/preferences/constants'

describe('Tipos de idioma y tema (design 18.3, 19.1)', () => {
  it('Locale es una unión literal de tres idiomas', () => {
    expectTypeOf<Locale>().toEqualTypeOf<'es' | 'en' | 'pt-BR'>()
    expectTypeOf<string>().not.toExtend<Locale>()
  })
  it('ThemePreference y ResolvedTheme son uniones literales', () => {
    expectTypeOf<ThemePreference>().toEqualTypeOf<'light' | 'dark' | 'system'>()
    expectTypeOf<ResolvedTheme>().toEqualTypeOf<'light' | 'dark'>()
    expectTypeOf<ResolvedTheme>().toExtend<ThemePreference>()
  })
  it('UserPreferences contiene solo tema e idioma', () => {
    expectTypeOf<UserPreferences>().toEqualTypeOf<{ theme: ThemePreference; locale: Locale }>()
  })
  it('las tuplas de valores coinciden con las uniones', () => {
    expectTypeOf(LOCALES).toEqualTypeOf<readonly ['es', 'en', 'pt-BR']>()
    expectTypeOf(THEME_PREFERENCES).toEqualTypeOf<readonly ['light', 'dark', 'system']>()
  })
  it('LocaleInfo tiene id, nombre nativo y etiqueta Intl', () => {
    expectTypeOf<LocaleInfo>().toEqualTypeOf<{ id: Locale; nativeName: string; intlTag: string }>()
  })
  it('MessageDescriptor y ValidationIssue llevan solo claves, códigos y parámetros crudos', () => {
    expectTypeOf<MessageDescriptor['key']>().toBeString()
    expectTypeOf<ValidationIssue['code']>().toBeString()
    const descriptor: MessageDescriptor = { key: 'common.actions.retry', params: { name: 'App', count: 2 } }
    expect(JSON.parse(JSON.stringify(descriptor))).toEqual(descriptor)
    // @ts-expect-error un parámetro no puede ser una función ni un objeto arbitrario
    const invalid: MessageDescriptor = { key: 'common.actions.retry', params: { fn: () => 'x' } }
    expect(invalid).toBeDefined()
  })
})
