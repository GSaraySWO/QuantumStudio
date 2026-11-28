import type { Formatters } from '@/i18n/formatters'

const MINUS = '\u2212'

/** Diferencia con signo (São Paulo menos N. Virginia) en el idioma activo: `+10,00`, `−2,50` o `0,00`. */
export function signedMoney(formatters: Formatters, cents: number): string {
  if (cents === 0) return formatters.money(0)
  return `${cents < 0 ? MINUS : '+'}${formatters.money(Math.abs(cents))}`
}
