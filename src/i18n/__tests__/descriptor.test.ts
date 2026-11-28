import { msg } from '../descriptor'
import { createTranslator } from '../translator'
import { catalogs } from '../catalogs'

describe('descriptores (design 20.1)', () => {
  it('msg es serializable y equivale a { key, params }', () => {
    const descriptor = msg('common.actions.retry')
    expect(descriptor).toEqual({ key: 'common.actions.retry' })
    expect(JSON.parse(JSON.stringify(descriptor))).toEqual(descriptor)
  })

  it('msg rechaza parámetros del tipo equivocado', () => {
    // @ts-expect-error esta clave no tiene marcadores
    msg('common.actions.retry', { name: 1 })
    // @ts-expect-error la clave no existe
    msg('no.existe')
  })

  it('t.message resuelve el descriptor y t.error usa errors.generic para códigos desconocidos', () => {
    const t = createTranslator(catalogs, 'en')
    expect(t.message(msg('common.actions.retry'))).toBe(t('common.actions.retry'))
    expect(t.error({ code: 'NO_SUCH_CODE' })).toBe(t('errors.generic'))
    expect(t.error({ code: 'NO_SUCH_CODE', field: 'x' })).toBe(t('errors.generic'))
  })

  it('una clave faltante en el idioma activo usa es', () => {
    const partial = { ...catalogs, en: { ...catalogs.en, common: { actions: { retry: '' }, brand: catalogs.en.common.brand } } }
    const onMissing = vi.fn()
    const t = createTranslator(partial, 'en', { onMissing })
    expect(t.message(msg('common.actions.retry'))).toBe(catalogs.es.common.actions.retry)
    expect(onMissing).toHaveBeenCalledWith('common.actions.retry', 'en')
  })
})
