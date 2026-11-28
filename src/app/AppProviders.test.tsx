import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act, render, screen } from '@/test/render'
import { useEffect } from 'react'
import { AppProviders } from '@/app/AppProviders'
import { useLocale } from '@/hooks/useLocale'
import { useTheme } from '@/hooks/useTheme'
import { LOCALE_STORAGE_KEY, THEME_STORAGE_KEY } from '@/preferences/constants'
import { createMockServices } from '@/services/registry'
import { useModernizationState, useNewAppState } from '@/state'
import { colorSchemeMock } from '@/test/colorSchemeMock'
import { createTestPreferences } from '@/test/preferencesFixtures'
import { createMemoryStorage } from '@/test/storageFakes'
import { createPreferencesStore } from '@/preferences/preferencesStore'
import { useAnnounce } from '@/app/providers/LiveAnnouncerProvider'
import { useServices } from '@/app/providers/ServicesProvider'
import { StudioStateProvider } from '@/state'

const services = createMockServices({ latencyMs: 0 })

describe('AppProviders (tarea 20.9)', () => {
  beforeEach(() => colorSchemeMock({ dark: false }))

  it('el orden es Locale > Theme > LiveAnnouncer > Services > StudioState', () => {
    const source = readFileSync(join(process.cwd(), 'src/app/AppProviders.tsx'), 'utf8')
    const order = ['<LocaleProvider', '<ThemeProvider', '<LiveAnnouncerProvider', '<ServicesProvider', '<StudioStateProvider'].map(
      (tag) => source.indexOf(tag),
    )
    expect(order.every((index) => index > -1)).toBe(true)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
  })

  it('StudioStateProvider no importa nada de preferences/', () => {
    for (const file of ['src/state/StudioStateProvider.tsx', 'src/state/modernizationReducer.ts', 'src/state/newAppReducer.ts']) {
      expect(readFileSync(join(process.cwd(), file), 'utf8')).not.toMatch(/preferences|useLocale|useTheme/)
    }
  })

  function Probe({ onRender }: { onRender: (value: ReturnType<typeof useAll>) => void }) {
    const all = useAll()
    onRender(all)
    return null
  }
  function useAll() {
    return {
      locale: useLocale(),
      theme: useTheme(),
      modernization: useModernizationState(),
      newApp: useNewAppState(),
      announce: useAnnounce(),
      services: useServices(),
    }
  }

  it('un cambio de preferencias no altera el estado del flujo y solo escribe las dos claves', () => {
    const prefs = createTestPreferences()
    let current!: ReturnType<typeof useAll>
    render(
      <AppProviders services={services} preferencesStore={prefs.store} snapshot={prefs.snapshot}>
        <Probe onRender={(value) => (current = value)} />
      </AppProviders>,
    )
    const before = { modernization: current.modernization, newApp: current.newApp }
    act(() => current.locale.setLocale('pt-BR'))
    act(() => current.theme.setPreference('dark'))
    expect(current.modernization).toBe(before.modernization)
    expect(current.newApp).toBe(before.newApp)
    expect(current.modernization).toEqual(before.modernization)
    expect(prefs.storage.writes).toEqual([
      [LOCALE_STORAGE_KEY, 'pt-BR'],
      [THEME_STORAGE_KEY, 'dark'],
    ])
    expect(prefs.storage.keys().sort()).toEqual([LOCALE_STORAGE_KEY, THEME_STORAGE_KEY].sort())
  })

  it('un árbol nuevo sobre el mismo almacenamiento restaura preferencias y deja el flujo vacío', () => {
    const storage = createMemoryStorage()
    const first = createTestPreferences({ storage })
    let current!: ReturnType<typeof useAll>
    const view = render(
      <AppProviders services={services} preferencesStore={first.store} snapshot={first.snapshot}>
        <Probe onRender={(value) => (current = value)} />
      </AppProviders>,
    )
    act(() => current.locale.setLocale('en'))
    act(() => current.theme.setPreference('light'))
    view.unmount()
    const store = createPreferencesStore(() => storage)
    const restored = store.read()
    expect(restored).toEqual({ locale: 'en', theme: 'light' })
    const second = createTestPreferences({ storage, ...restored })
    render(
      <AppProviders services={services} preferencesStore={second.store} snapshot={second.snapshot}>
        <Probe onRender={(value) => (current = value)} />
      </AppProviders>,
    )
    expect(current.locale.locale).toBe('en')
    expect(current.theme.preference).toBe('light')
    expect(current.modernization.selectedApplication).toBeNull()
    expect(current.newApp.selectedTemplateId).toBeNull()
  })

  it('el estado del flujo nunca se escribe en el almacenamiento', () => {
    const prefs = createTestPreferences()
    function Writer() {
      const { setLocale } = useLocale()
      useEffect(() => setLocale('en'), [setLocale])
      return <span>listo</span>
    }
    render(
      <AppProviders services={services} preferencesStore={prefs.store} snapshot={prefs.snapshot}>
        <Writer />
      </AppProviders>,
    )
    expect(screen.getByText('listo')).toBeInTheDocument()
    for (const [key] of prefs.storage.writes) expect([THEME_STORAGE_KEY, LOCALE_STORAGE_KEY]).toContain(key)
  })

  it('StudioStateProvider por sí solo no escribe nada', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem')
    render(<StudioStateProvider>x</StudioStateProvider>)
    expect(spy).not.toHaveBeenCalled()
    spy.mockRestore()
  })
})
