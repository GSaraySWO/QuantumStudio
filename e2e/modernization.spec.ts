import { expect, test } from '@playwright/test'
import { collectConsoleErrors, expectNoHorizontalOverflow, FAST } from './helpers'

const VIEWPORTS = [
  { name: 'móvil', width: 375, height: 812 },
  { name: 'escritorio', width: 1280, height: 800 },
] as const

for (const viewport of VIEWPORTS) {
  test(`J-A modernización completa en ${viewport.name} (${viewport.width} px)`, async ({ page }) => {
    const errors = collectConsoleErrors(page)
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.goto(`/?${FAST}`)
    await page.getByRole('link', { name: /Iniciar modernización/ }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Modernización: aplicaciones' })).toBeFocused()
    await expect(page.getByText('Paso 1 de 3')).toBeVisible()

    const start = page.getByRole('button', { name: /Iniciar evaluación/ })
    await expect(start).toBeDisabled()
    await expect(page.getByText(/15 de 15 aplicaciones/)).toBeVisible()
    if (viewport.width < 1024) await expect(page.getByRole('table')).toHaveCount(0)
    else await expect(page.getByRole('table')).toBeVisible()

    // Búsqueda y filtros.
    await page.getByLabel('Buscar aplicaciones').fill('cobol')
    await expect(page.getByText(/ de 15 aplicaciones/)).not.toHaveText(/^15 de 15/)
    await page.getByLabel('Buscar aplicaciones').fill('zzzz-sin-resultados')
    await expect(page.getByText('Ninguna aplicación coincide')).toBeVisible()
    await page.getByRole('button', { name: 'Limpiar filtros' }).last().click()
    await expect(page.getByText(/15 de 15 aplicaciones/)).toBeVisible()

    if (viewport.width < 768) {
      await page.getByRole('button', { name: /^Filtros/ }).click()
      await page.getByRole('combobox', { name: 'Complejidad' }).click()
      await page.getByRole('option', { name: 'Muy alta' }).click()
      await page.getByRole('button', { name: 'Ver resultados' }).click()
    } else {
      await page.getByRole('combobox', { name: 'Complejidad' }).click()
      await page.getByRole('option', { name: 'Muy alta' }).click()
    }
    await expect(page.getByText(/de 15 aplicaciones/)).not.toHaveText(/^15 de 15/)
    await expectNoHorizontalOverflow(page)

    // Selección y cambio de selección con la selección oculta por un filtro.
    const radios = page.getByRole('radio')
    await radios.first().check()
    await page.getByLabel('Buscar aplicaciones').fill('zzzz-sin-resultados')
    await expect(page.getByText('La aplicación seleccionada está oculta por los filtros actuales.')).toBeVisible()
    await page.getByRole('button', { name: 'Limpiar filtros' }).last().click()
    await expect(start).toBeEnabled()

    await start.click()
    await expect(page.getByRole('heading', { level: 1, name: 'Modernización: evaluación' })).toBeVisible()
    await expect(page.getByText('Paso 2 de 3')).toBeVisible()
    await expect(page.getByRole('progressbar')).toBeVisible()
    await expect(page.getByRole('list', { name: 'Pasos del proceso' }).getByRole('listitem')).toHaveCount(8)
    await expectNoHorizontalOverflow(page)

    // Navega sola al informe (en menos de 2 s tras completar).
    await expect(page.getByRole('heading', { level: 1, name: 'Modernización: informe' })).toBeVisible({ timeout: 20_000 })
    await expect(page.getByText('no a un análisis individual del código fuente', { exact: false })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Informe de referencia' })).toBeVisible()
    await expect(page.getByText('Paso 3 de 3')).toBeVisible()
    const report = page.frameLocator('iframe[title^="Informe de referencia"]')
    await expect(report.getByRole('heading', { level: 1, name: 'Executive Summary' })).toBeVisible()
    await expect(page.locator('iframe[title^="Informe de referencia"]')).toHaveAttribute('src', '/qam/report/Cobol/pages/index.html')
    const [standalone] = await Promise.all([
      page.waitForEvent('popup'),
      page.getByRole('link', { name: 'Mostrar en pantalla completa' }).click(),
    ])
    await expect(standalone).toHaveURL(/\/qam\/report\/Cobol\/pages\/index\.html$/)
    await expect(standalone.getByRole('heading', { level: 1, name: 'Executive Summary' })).toBeVisible()
    expect(await standalone.evaluate(() => window.opener === null)).toBe(true)
    await standalone.close()
    await expectNoHorizontalOverflow(page)

    await page.getByRole('button', { name: 'Reiniciar' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Quantum Studio' })).toBeVisible()
    expect(errors).toEqual([])
  })
}

for (const [search, folder] of [
  ['COBOL', 'Cobol'],
  ['Java 8', 'Java'],
  ['Oracle Forms', 'Oracle'],
  ['Visual Basic 6', 'Vb6'],
  ['.NET Framework 3.5', 'Net'],
  ['PHP 5', 'Php'],
] as const) {
  test(`reporte mapeado de ${folder} y navegacion interna`, async ({ page, request }) => {
    await page.goto(`/modernizacion/aplicaciones?${FAST}`)
    await page.getByLabel('Buscar aplicaciones').fill(search)
    await page.getByRole('radio').first().check()
    await page.getByRole('button', { name: /Iniciar evaluación/ }).click()
    const iframe = page.locator('iframe[title^="Informe de referencia"]')
    await expect(iframe).toHaveAttribute('src', `/qam/report/${folder}/pages/index.html`, { timeout: 20_000 })
    const report = page.frameLocator('iframe[title^="Informe de referencia"]')
    await expect(report.getByRole('heading', { level: 1, name: 'Executive Summary' })).toBeVisible()
    expect((await request.get(`/qam/report/${folder}/report.css`)).ok()).toBe(true)
    expect((await request.get(`/qam/report/${folder}/report.js`)).ok()).toBe(true)
    // Exercise the report's own mobile navigation script, even in desktop projects.
    await iframe.evaluate((element) => {
      element.style.width = '375px'
      element.scrollIntoView({ block: 'start' })
    })
    await report.getByRole('button', { name: 'Menu', exact: true }).click()
    await expect(report.locator('.report-sidebar')).toHaveClass(/\bopen\b/)
    await report.getByRole('link', { name: 'Current State', exact: true }).click()
    await expect(report.getByRole('heading', { level: 1 })).not.toHaveText('Executive Summary')
    const [standalone] = await Promise.all([
      page.waitForEvent('popup'),
      page.getByRole('link', { name: 'Mostrar en pantalla completa' }).click(),
    ])
    await expect(standalone).toHaveURL(new RegExp(`/qam/report/${folder}/pages/index\\.html$`))
    await expect(standalone.getByRole('heading', { level: 1, name: 'Executive Summary' })).toBeVisible()
    await standalone.close()
  })
}

test('HTML ausente muestra error y el reintento carga el mismo reporte', async ({ page }) => {
  const url = '**/qam/report/Cobol/pages/index.html'
  await page.route(url, (route) => route.fulfill({ status: 404, body: 'Not found' }))
  await page.goto(`/modernizacion/aplicaciones?${FAST}`)
  await page.getByRole('radio').first().check()
  await page.getByRole('button', { name: /Iniciar evaluación/ }).click()
  const content = page.getByRole('region', { name: 'Informe de referencia' })
  await expect(content.getByRole('alert')).toContainText('No se pudo cargar el informe de referencia', { timeout: 20_000 })
  await expect(page.locator('iframe')).toHaveCount(0)
  await page.unroute(url)
  await page.getByRole('button', { name: 'Reintentar', exact: true }).click()
  await expect(page.frameLocator('iframe').getByRole('heading', { level: 1, name: 'Executive Summary' })).toBeVisible()
})

test('recargar la evaluación vuelve a la selección con un aviso', async ({ page }) => {
  await page.goto(`/modernizacion/evaluacion?${FAST}`)
  await expect(page.getByRole('heading', { level: 1, name: 'Modernización: aplicaciones' })).toBeVisible()
  await expect(page.getByText(/no hay una aplicación seleccionada/)).toBeVisible()
})

test('salir de una evaluación en curso pide confirmación', async ({ page }) => {
  await page.goto('/modernizacion/aplicaciones')
  await page.getByRole('radio').first().check()
  await page.getByRole('button', { name: /Iniciar evaluación/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Modernización: evaluación' })).toBeVisible()
  await page.getByRole('button', { name: 'Inicio', exact: true }).click()
  const dialog = page.getByRole('alertdialog')
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Seguir aquí' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Modernización: evaluación' })).toBeVisible()
  await page.getByRole('button', { name: 'Inicio', exact: true }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Cancelar proceso' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Quantum Studio' })).toBeVisible()
})



