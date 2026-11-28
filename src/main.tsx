import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from '@/app/App'
import { bootstrapPreferences } from '@/app/providers/bootstrapPreferences'
import { createPreferencesStore } from '@/preferences/preferencesStore'
import '@/styles/globals.css'

const container = document.getElementById('root')
if (!container) throw new Error('No se encontró el elemento #root')

// Las preferencias se resuelven antes del primer render (design 18.4, 23.3).
const preferencesStore = createPreferencesStore()
const snapshot = bootstrapPreferences({ store: preferencesStore })

createRoot(container).render(
  <StrictMode>
    <App preferencesStore={preferencesStore} snapshot={snapshot} />
  </StrictMode>,
)
