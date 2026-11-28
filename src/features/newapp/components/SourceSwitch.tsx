import type { ReactNode } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useT } from '@/hooks/useT'
import type { SourceMode } from '@/types'

interface SourceSwitchProps {
  mode: SourceMode
  onModeChange: (mode: SourceMode) => void
  templates: ReactNode
  custom: ReactNode
}

/** Alterna entre plantillas y requisitos personalizados. Solo el panel activo está montado; los valores viven en el estado (Req 7.3, 7.4, 7.7). */
export function SourceSwitch({ mode, onModeChange, templates, custom }: SourceSwitchProps) {
  const t = useT()
  return (
    <Tabs value={mode} onValueChange={(value) => onModeChange(value === 'custom' ? 'custom' : 'template')} className="space-y-4">
      <TabsList aria-label={t('newapp.source.tabsLabel')} className="h-auto w-full flex-wrap sm:w-auto">
        <TabsTrigger value="template" className="min-h-11 flex-1 sm:flex-none">{t('newapp.source.templatesTab')}</TabsTrigger>
        <TabsTrigger value="custom" className="min-h-11 flex-1 sm:flex-none">{t('newapp.source.customTab')}</TabsTrigger>
      </TabsList>
      <TabsContent value="template">{templates}</TabsContent>
      <TabsContent value="custom">{custom}</TabsContent>
    </Tabs>
  )
}
