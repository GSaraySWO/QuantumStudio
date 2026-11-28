import type { LucideIcon } from 'lucide-react'
import {
  AppWindow,
  BarChart3,
  Bot,
  Boxes,
  Cloud,
  Cpu,
  Database,
  FileText,
  Globe,
  HardDrive,
  Network,
  Server,
  ShieldCheck,
  Smartphone,
  Users,
  Zap,
} from 'lucide-react'
/** Mapa de claves semánticas a iconos Lucide. Los datos hacen referencia a la clave, nunca al componente. */
export const ICON_MAP = {
  application: AppWindow,
  analytics: BarChart3,
  ai: Bot,
  modules: Boxes,
  cloud: Cloud,
  compute: Cpu,
  database: Database,
  document: FileText,
  globe: Globe,
  storage: HardDrive,
  network: Network,
  server: Server,
  security: ShieldCheck,
  mobile: Smartphone,
  users: Users,
  performance: Zap,
} as const satisfies Record<string, LucideIcon>
export type IconKey = keyof typeof ICON_MAP
/** Los datos guardan claves como string; esta guarda las acota al mapa. */
export const isIconKey = (key: string): key is IconKey => Object.hasOwn(ICON_MAP, key)
interface BaseProps {
  iconKey: IconKey
  className?: string
}
/** El icono acompaña a un texto visible: se oculta de las tecnologías de asistencia. */
interface DecorativeProps extends BaseProps {
  decorative: true
  label?: never
}
/** El icono aparece solo: requiere un nombre accesible (verificado por el compilador). */
interface LabeledProps extends BaseProps {
  label: string
  decorative?: false
}
export type IconByKeyProps = DecorativeProps | LabeledProps
/** Renderiza un icono por clave. Debe ser decorativo (junto a texto) o llevar `label`. */
export function IconByKey(props: IconByKeyProps) {
  const Icon = ICON_MAP[props.iconKey]
  if (props.decorative) {
    return <Icon className={props.className ?? 'size-5'} aria-hidden="true" />
  }
  return <Icon className={props.className ?? 'size-5'} role="img" aria-label={props.label} />
}
