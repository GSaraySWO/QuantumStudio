import type { ComponentType } from 'react'
import { render, screen } from '@/test/render'
import { tFor } from '@/test/localeFixtures'
import { testAppDescription, testAppName, testLegacyApps } from '@/test/legacyFixtures'
import { technologyLabels } from '@/domain/catalog/technologies'
import type { ReportMetadata } from '@/types'
import { ReportContent, type ReportContentProps } from './reportContent'
import { ReportMetadataList } from './ReportMetadataList'
import { ReportSummary } from './ReportSummary'
const esText = tFor('es')

const application = testLegacyApps[0]!
const metadata: ReportMetadata = {
  reportId: 'report:1', assessmentId: 'assessment:1', applicationName: { key: application.nameKey }, status: 'completed',
  generatedAt: '2026-03-04T15:05:09.000Z', durationMs: 65_000, engine: 'simulated', isSimulated: true,
}

describe('Componentes del informe', () => {
  it('ReportSummary muestra los campos de la aplicación y el estado Completado', () => {
    render(<ReportSummary application={application} status="completed" />)
    for (const text of [testAppName(application), testAppDescription(application), technologyLabels[application.technology], application.version, esText(`modernization.complexity.${application.complexity}`), esText(`modernization.criticality.${application.criticality}`), esText('modernization.catalog.ageYears', { count: application.ageYears })]) {
      expect(screen.getByText(text)).toBeInTheDocument()
    }
    expect(screen.getByText(esText('modernization.report.statusValue.completed'))).toBeInTheDocument()
  })

  it('ReportMetadataList muestra identificador, fecha legible, duración y motor', () => {
    render(<ReportMetadataList metadata={metadata} />)
    expect(screen.getByText('report:1')).toBeInTheDocument()
    expect(screen.getByText(/de 2026/)).toBeInTheDocument()
    expect(screen.getByText('1 min 5 s')).toBeInTheDocument()
    expect(screen.getByText(esText('modernization.report.engine.simulated'))).toBeInTheDocument()
  })

  it('el marcador se identifica como contenido de ejemplo y no genera hallazgos reales', () => {
    render(<ReportContent application={application} metadata={metadata} />)
    expect(screen.getByRole('heading', { name: esText('modernization.report.placeholderTitle') })).toBeInTheDocument()
    expect(screen.getByText(esText('modernization.report.placeholderNote'))).toBeInTheDocument()
  })

  it('otro componente con el mismo contrato puede sustituir al marcador', () => {
    const Real: ComponentType<ReportContentProps> = ({ application: app }) => <p>Informe real de {esText(app.nameKey)}</p>
    const Swappable: ComponentType<ReportContentProps> = Real
    render(<Swappable application={application} metadata={metadata} />)
    expect(screen.getByText(`Informe real de ${testAppName(application)}`)).toBeInTheDocument()
  })
})
