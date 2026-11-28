import { createContext, useContext, type ReactNode } from 'react'
import type { Services } from '@/services/contracts'
const ServicesContext = createContext<Services | null>(null)
interface ServicesProviderProps {
  services: Services
  children: ReactNode
}
/** Único punto por el que la UI recibe los servicios. La implementación (mock o real) se inyecta desde la raíz. */
export function ServicesProvider({ services, children }: ServicesProviderProps) {
  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>
}
export function useServices(): Services {
  const services = useContext(ServicesContext)
  if (!services) {
    throw new Error('useServices debe usarse dentro de <ServicesProvider>. Envuelva la aplicación con el proveedor.')
  }
  return services
}
