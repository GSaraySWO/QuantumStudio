import type { ComponentType } from 'react'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import userEvent from '@testing-library/user-event'
import { act, render, screen, setTestLocale } from '@/test/render'
import { tFor } from '@/test/localeFixtures'
import { testAppDescription, testAppName, testLegacyApps } from '@/test/legacyFixtures'
import { sampleReportUrl } from '@/domain/catalog/sampleReports'
import { technologyLabels } from '@/domain/catalog/technologies'
import type { LegacyTechnology, ReportMetadata } from '@/types'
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
  const fetchReport = vi.fn<typeof fetch>()
  beforeEach(() => {
    fetchReport.mockReset()
    fetchReport.mockResolvedValue(new Response('<div class="report-layout"><main class="report-main">Example</main></div>'))
    vi.stubGlobal('fetch', fetchReport)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('ReportSummary muestra los campos de la aplicación y el estado Completado', () => {
    render(<ReportSummary application={application} status="completed" />)
    for (const text of [testAppName(application), testAppDescription(application), technologyLabels[application.technology], application.version, esText(`modernization.complexity.${application.complexity}`), esText(`modernization.criticality.${application.criticality}`), esText('modernization.catalog.ageYears', { count: application.ageYears })]) {
      expect(screen.getByText(text)).toBeInTheDocument()
    }
    expect(screen.getByText(esText('modernization.report.statusValue.completed'))).toBeInTheDocument()
  })

  it('ReportMetadataList muestra identificador, fecha legible y duración sin el motor', () => {
    render(<ReportMetadataList metadata={metadata} />)
    expect(screen.getByText('report:1')).toBeInTheDocument()
    expect(screen.getByText(/de 2026/)).toBeInTheDocument()
    expect(screen.getByText('1 min 5 s')).toBeInTheDocument()
    expect(screen.queryByText(esText('modernization.report.engine.simulated'))).not.toBeInTheDocument()
  })

  it('el informe identifica su alcance de referencia', () => {
    render(<ReportContent application={application} metadata={metadata} />)
    expect(screen.getByRole('heading', { name: esText('modernization.report.placeholderTitle') })).toBeInTheDocument()
    expect(screen.getByText(esText('modernization.report.placeholderNote'))).toBeInTheDocument()
    expect(screen.getByText(esText('modernization.report.placeholderNote'))).toHaveTextContent('no a un análisis individual del código fuente')
  })

  it.each([
    ['es', 'no a un análisis individual del código fuente'],
    ['en', 'not an individual analysis of the source code'],
    ['pt-BR', 'não a uma análise individual do código-fonte'],
  ] as const)('%s muestra el alcance del informe de referencia', (locale, explanation) => {
    setTestLocale(locale)
    render(<ReportContent application={application} metadata={metadata} />)
    expect(screen.getByText(tFor(locale)('modernization.report.placeholderNote'))).toHaveTextContent(explanation)
  })

  it.each([
    ['cobol-zos', 'Cobol'],
    ['java8-spring', 'Java'],
    ['oracle-forms', 'Oracle'],
    ['vb6-sqlserver', 'Vb6'],
    ['dotnet35', 'Net'],
    ['php5-mysql', 'Php'],
  ] satisfies [LegacyTechnology, string][])('incrusta %s y abre el mismo index.html (%s)', async (technology, folder) => {
    const url = `/qam/report/${folder}/pages/index.html`
    fetchReport.mockResolvedValue(new Response(readFileSync(resolve(process.cwd(), 'public', 'qam', 'report', folder, 'pages', 'index.html'), 'utf8')))
    render(<ReportContent application={{ ...application, technology }} metadata={metadata} />)
    expect(screen.getByText(esText('modernization.report.sampleLoading'))).toBeInTheDocument()
    const link = await screen.findByRole('link', { name: esText('modernization.report.openFullscreen') })
    expect(link).toHaveAttribute('href', url)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getByTitle(esText('modernization.report.previewTitle', { name: testAppName(application) }))).toHaveAttribute('src', url)
    expect(fetchReport).toHaveBeenCalledWith(url, { signal: expect.any(AbortSignal) })
  })

  it.each([
    ['404', () => new Response('', { status: 404 })],
    ['500', () => new Response('', { status: 500 })],
    ['fallback SPA', () => new Response('<html><body><div id="root"></div></body></html>')],
  ])('muestra error ante %s y permite reintentar sin cambiar el reporte', async (_name, response) => {
    fetchReport.mockResolvedValueOnce(response())
    render(<ReportContent application={application} metadata={metadata} />)
    expect(await screen.findByRole('alert')).toHaveTextContent(esText('modernization.report.sampleErrorTitle'))
    expect(screen.queryByRole('link', { name: esText('modernization.report.openFullscreen') })).not.toBeInTheDocument()
    expect(document.querySelector('iframe')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: esText('common.actions.retry') }))
    expect(await screen.findByRole('link', { name: esText('modernization.report.openFullscreen') })).toHaveAttribute('href', sampleReportUrl(application.technology))
    expect(fetchReport).toHaveBeenCalledTimes(2)
  })

  it('cambiar la tecnologia aborta la carga anterior y no muestra el reporte obsoleto', async () => {
    let finish: ((response: Response) => void) | undefined
    fetchReport.mockImplementationOnce(() => new Promise<Response>((resolve) => { finish = resolve }))
    const { rerender } = render(<ReportContent application={application} metadata={metadata} />)
    const signal = fetchReport.mock.calls[0]?.[1]?.signal
    rerender(<ReportContent application={{ ...application, technology: 'php5-mysql' }} metadata={metadata} />)
    expect(signal?.aborted).toBe(true)
    expect(await screen.findByRole('link', { name: esText('modernization.report.openFullscreen') })).toHaveAttribute('href', '/qam/report/Php/pages/index.html')
    await act(async () => {
      finish?.(new Response('<div class="report-layout"><main class="report-main"></main></div>'))
    })
    expect(screen.getByTitle(esText('modernization.report.previewTitle', { name: testAppName(application) }))).toHaveAttribute('src', '/qam/report/Php/pages/index.html')
  })

  it('otro componente con el mismo contrato puede sustituir al marcador', () => {
    const Real: ComponentType<ReportContentProps> = ({ application: app }) => <p>Informe real de {esText(app.nameKey)}</p>
    const Swappable: ComponentType<ReportContentProps> = Real
    render(<Swappable application={application} metadata={metadata} />)
    expect(screen.getByText(`Informe real de ${testAppName(application)}`)).toBeInTheDocument()
  })
})
