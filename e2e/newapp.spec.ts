import { readFile } from 'node:fs/promises'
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
}

test('J-B plantilla: generación, aplicación en una pestaña nueva, arquitectura y costos', async ({ page, context }) => {
  const errors = collectConsoleErrors(page)
  await startFromTemplate(page, 0)
  await expect(page.getByRole('heading', { level: 1, name: 'Desarrollo: generación' })).toBeVisible()
  await expect(page.getByRole('list', { name: 'Pasos de la simulación' }).getByRole('listitem')).toHaveCount(10)
  await expect(page.getByRole('heading', { level: 1, name: 'Desarrollo: resultado' })).toBeVisible({ timeout: 25_000 })

  await expect(page.getByRole('heading', { level: 2, name: 'Aplicación generada' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: 'Arquitectura AWS propuesta' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: 'Comparación de costos por región' })).toBeVisible()
  await expect(page.getByText('AWS no tiene una región en Chile.', { exact: false })).toBeVisible()
  await expect(page.getByText('Todos los precios son estimaciones simuladas', { exact: false })).toBeVisible()
  await expect(page.getByText('Más económica').first()).toBeVisible()
  await expectNoHorizontalOverflow(page)

  const [popup] = await Promise.all([context.waitForEvent('page'), page.getByRole('button', { name: 'Abrir aplicación' }).click()])
  await popup.waitForLoadState('domcontentloaded')
  expect(popup.url()).toMatch(/^blob:/)
  await expect(popup.getByRole('navigation', { name: 'Vistas de la aplicación' })).toBeVisible()
  const views = popup.getByRole('navigation', { name: 'Vistas de la aplicación' }).getByRole('button')
  expect(await views.count()).toBeGreaterThanOrEqual(3)
  await views.nth(1).click()
  await expect(views.nth(1)).toHaveAttribute('aria-current', /.+/)
  expect(await popup.evaluate(() => window.opener)).toBeNull()
  await popup.close()

  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Descargar HTML' }).click()])
  expect(download.suggestedFilename()).toMatch(/\.html$/)
  const path = await download.path()
  expect(await readFile(path, 'utf8')).toMatch(/<!doctype html>/i)

  await page.getByRole('button', { name: 'Mostrar vista previa' }).click()
  await expect(page.locator('iframe[sandbox="allow-scripts"]')).toBeVisible()

  await page.getByRole('button', { name: 'Reiniciar', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Quantum Studio' })).toBeVisible()
  expect(errors).toEqual([])
})

test('J-B personalizado: validación, foco y generación', async ({ page }) => {
  await page.goto(`/nueva-app/origen?${FAST}`)
  await page.getByRole('tab', { name: 'Aplicación personalizada' }).click()
  // El botón usa aria-disabled mientras el formulario es inválido: sigue siendo activable para mostrar los errores (Req 8.12).
  await page.getByRole('button', { name: 'Generar aplicación' }).click({ force: true })
  await expect(page.getByLabel(/^Nombre de la aplicación/)).toBeFocused()
  await expect(page.getByText('Este campo es obligatorio.').first()).toBeVisible()

  await page.getByLabel(/^Nombre de la aplicación/).fill('<b>Gestor</b> de pedidos')
  await page.getByLabel(/^Descripción del negocio/).fill('Aplicación para gestionar pedidos de clientes y su despacho.')
  await page.getByRole('combobox', { name: /Dominio de negocio/ }).click()
  await page.getByRole('option', { name: 'Logística' }).click()
  await expect(page.getByRole('combobox', { name: /Dominio de negocio/ })).toHaveText(/Logística/)
  await page.getByLabel(/^Objetivo 1/).fill('Reducir los tiempos de entrega')
  await page.getByLabel(/^Función 1/).fill('Seguimiento de pedidos')
  await page.getByLabel(/^Tipo de usuario 1/).fill('Operador')
  await expect(page.getByRole('button', { name: 'Generar aplicación' })).not.toHaveAttribute('aria-disabled')
  await expectNoHorizontalOverflow(page)

  // Cambiar de pestaña conserva los valores.
  await page.getByRole('tab', { name: 'Plantillas' }).click()
  await page.getByRole('tab', { name: 'Aplicación personalizada' }).click()
  await expect(page.getByLabel(/^Nombre de la aplicación/)).toHaveValue('<b>Gestor</b> de pedidos')

  await page.getByRole('button', { name: 'Generar aplicación' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Desarrollo: resultado' })).toBeVisible({ timeout: 25_000 })
  await expect(page.getByText('<b>Gestor</b> de pedidos').first()).toBeVisible()
  expect(await page.locator('main b').count()).toBe(0)
})

test('J-B en móvil: diagrama y costos sin desbordar', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await startFromTemplate(page, 2)
  await expect(page.getByRole('heading', { level: 1, name: 'Desarrollo: resultado' })).toBeVisible({ timeout: 25_000 })
  await expect(page.getByRole('heading', { level: 2, name: 'Comparación de costos por región' })).toBeVisible()
  await expectNoHorizontalOverflow(page)
})





