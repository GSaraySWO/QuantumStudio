import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import * as initial from '@/preferences/initialPreferences'
import { createMemoryStorage } from '@/test/storageFakes'
import { createPreferencesStore } from '@/preferences/preferencesStore'
import { bootstrapPreferences } from './bootstrapPreferences'

describe('bootstrapPreferences (design 18.4)', () => {
  afterEach(() => {
    initial.resetPublishedSnapshot()
    vi.restoreAllMocks()
    document.documentElement.classList.remove('dark')
  })

  it('con una instantánea publicada la devuelve sin llamar a nada más', () => {
    const published = initial.initializePreferences({ store: createPreferencesStore(() => createMemoryStorage()) })
    const spy = vi.spyOn(initial, 'initializePreferences')
    expect(bootstrapPreferences()).toBe(published)
    expect(spy).not.toHaveBeenCalled()
  })

  it('sin instantánea llama exactamente una vez a initializePreferences() y devuelve su resultado', () => {
    initial.resetPublishedSnapshot()
    const result = bootstrapPreferences({ store: createPreferencesStore(() => createMemoryStorage()) })
    expect(result).toBe(initial.getPublishedSnapshot())
    const again = bootstrapPreferences()
    expect(again).toBe(result)
  })

  it('el módulo no importa helpers de tema ni APIs de almacenamiento', () => {
    const source = readFileSync(join(process.cwd(), 'src/app/providers/bootstrapPreferences.ts'), 'utf8')
    const code = source.replace(/\/\*[\s\S]*?\*\//g, '')
    expect(code).not.toMatch(/preferences\/theme|preferencesStore|localStorage|sessionStorage|resolveTheme|applyThemeToDocument|document\./)
  })
})
