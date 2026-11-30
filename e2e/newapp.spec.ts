import { expect, test, type Page } from '@playwright/test'
import { collectConsoleErrors, expectNoHorizontalOverflow, FAST } from './helpers'

async function startFromTemplate(page: Page, index: number): Promise<void> {
  await page.goto(`/?${FAST}`)
  await page.getByRole('link', { name: /Iniciar desarrollo/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Desarrollo: origen' })).toBeVisible()
  const templates = page.getByRole('radiogroup', { name: 'Plantillas de aplicación' }).getByRole('radio')
  await expect(templates).toHaveCount(8)
  await templates.nth(index).check()
  await page.getByRole('button', { name: 'Generar aplicación' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Desarrollo: resultado' })).toBeVisible({ timeout: 25_000 })
}

const demos = [
  ['01_crm_comercial.html', 'CRM Comercial'],
  ['02_control_inventario.html', 'Control de Inventario'],
  ['03_gestion_empleados.html', 'Gestión de Empleados'],
  ['04_gestion_gastos.html', 'Gestión de Gastos'],
  ['05_tablero_ventas.html', 'Tablero de Ventas'],
  ['06_gestion_documental.html', 'Gestión Documental'],
  ['07_gestion_proyectos.html', 'Gestión de Proyectos'],
  ['08_portal_atencion_cliente.html', 'Portal de Atención al Cliente'],
] as const

for (const [index, [filename, name]] of demos.entries()) {
  test(`J-B plantilla ${name}: demo embebido y nueva pestaña`, async ({ page, context }) => {
    const errors = collectConsoleErrors(page)
    await startFromTemplate(page, index)
    const url = `/qsd/${filename}`
    const iframe = page.locator('iframe')
    await expect(iframe).toBeVisible()
    await expect(iframe).toHaveAttribute('src', url)
    await expect(iframe).not.toHaveAttribute('srcdoc', /.+/)
    const embedded = page.frameLocator('iframe')
    await expect(embedded.locator('body[data-app]')).toBeVisible()
    await expect(embedded.locator('section.view.active')).toHaveCount(1)
    const link = page.getByRole('link', { name: 'Abrir aplicación' })
    await expect(link).toHaveAttribute('href', url)
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    await expect(link).not.toHaveAttribute('download', /.*/)
    await expect(page.getByRole('button', { name: 'Descargar HTML' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Mostrar vista previa' })).toHaveCount(0)
    await expectNoHorizontalOverflow(page)
    const [popup] = await Promise.all([context.waitForEvent('page'), link.click()])
    await popup.waitForLoadState('domcontentloaded')
    expect(new URL(popup.url()).pathname).toBe(url)
    const appName = await embedded.locator('body').getAttribute('data-app')
    await expect(popup).toHaveTitle(new RegExp(appName!))
    expect(await popup.evaluate(() => window.opener)).toBeNull()
    const menu = popup.locator('.menu-toggle')
    if (await menu.isVisible()) await menu.click()
    const navigation = popup.locator('nav [data-view]:visible').nth(1)
    const viewId = await navigation.getAttribute('data-view')
    await navigation.click()
    await expect(popup.locator('section.view.active')).toHaveAttribute('id', viewId!)
    await popup.close()

    await expect(page.getByRole('heading', { level: 2, name: 'Arquitectura AWS propuesta' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'Comparación de costos por región' })).toBeVisible()
    await page.getByRole('button', { name: 'Reiniciar', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Quantum Studio' })).toBeVisible()
    expect(errors).toEqual([])
  })
}

test('J-B personalizado: Próximamente sin formulario ni generación', async ({ page }) => {
  await page.goto(`/nueva-app/origen?${FAST}`)
  const templates = page.getByRole('radiogroup', { name: 'Plantillas de aplicación' }).getByRole('radio')
  await templates.nth(1).check()
  await page.getByRole('tab', { name: 'Aplicación personalizada' }).click()
  await expect(page.getByRole('heading', { name: 'Próximamente', exact: true })).toBeVisible()
  await expect(page.getByRole('form')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Generar aplicación' })).toBeDisabled()
  await expectNoHorizontalOverflow(page)
  await page.getByRole('tab', { name: 'Plantillas', exact: true }).click()
  await expect(templates.nth(1)).toBeChecked()
  await expect(page.getByRole('button', { name: 'Generar aplicación' })).toBeEnabled()
})

test('J-B en móvil: demo, diagrama y costos sin desbordar', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await startFromTemplate(page, 2)
  await expect(page.locator('iframe')).toBeVisible()
  await expect(page.frameLocator('iframe').locator('body[data-app]')).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: 'Comparación de costos por región' })).toBeVisible()
  await expectNoHorizontalOverflow(page)
})
