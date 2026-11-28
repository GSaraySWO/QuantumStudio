/** Presets de viewport de los requisitos de diseño responsivo (Req 14.2). */
export const VIEWPORTS = {
  mobileSmall: { width: 320, height: 640 },
  mobile: { width: 375, height: 812 },
  tablet: { width: 768, height: 1024 },
  laptop: { width: 1024, height: 768 },
  desktop: { width: 1440, height: 900 },
  ultrawide: { width: 2560, height: 1440 },
} as const

export type ViewportName = keyof typeof VIEWPORTS
