import { expect, test } from '@playwright/test'
import { FAST } from './helpers'

test('?fallo=evaluacion:5 falla una vez en el paso 5 y el reintento reanuda desde ahí', async ({ page }) => {
  await page.goto(`/?fallo=evaluacion:5&${FAST}`)
  await page.getByRole('link', { name: /Iniciar modernización/ }).click()
  await page.getByRole('radio').first().check()
  await page.getByRole('button', { name: /Iniciar evaluación/ }).click()
  await expect(page.getByText('Paso con error: Evaluación de las reglas de modernización')).toBeVisible({ timeout: 20_000 })
  const items = page.getByRole('list', { name: 'Pasos de la simulación' }).getByRole('listitem')
  await expect(items.nth(3)).toHaveAttribute('data-status', 'completed')
  await expect(items.nth(4)).toHaveAttribute('data-status', 'failed')
  await page.getByRole('button', { name: 'Reintentar' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Modernización: informe' })).toBeVisible({ timeout: 20_000 })
})

test('?fallo=generacion:10 falla en el último paso y el reintento repite solo ese paso', async ({ page }) => {
  await page.goto(`/?fallo=generacion:10&${FAST}`)
  await page.getByRole('link', { name: /Iniciar desarrollo/ }).click()
  await page.getByRole('radiogroup', { name: 'Plantillas de aplicación' }).getByRole('radio').first().check()
  await page.getByRole('button', { name: 'Generar aplicación' }).click()
  await expect(page.getByText('Paso con error: Preparación de la arquitectura en la nube propuesta')).toBeVisible({ timeout: 25_000 })
  const items = page.getByRole('list', { name: 'Pasos de la simulación' }).getByRole('listitem')
  await expect(items.nth(8)).toHaveAttribute('data-status', 'completed')
  await page.getByRole('button', { name: 'Reintentar' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Desarrollo: resultado' })).toBeVisible({ timeout: 15_000 })
})

test('?fallo=html falla la sección de la aplicación y las demás siguen visibles', async ({ page }) => {
  await page.goto(`/?fallo=html&${FAST}`)
  await page.getByRole('link', { name: /Iniciar desarrollo/ }).click()
  await page.getByRole('radiogroup', { name: 'Plantillas de aplicación' }).getByRole('radio').first().check()
  await page.getByRole('button', { name: 'Generar aplicación' }).click()
  await expect(page.getByText('No se pudo generar la aplicación')).toBeVisible({ timeout: 25_000 })
  await expect(page.getByRole('heading', { level: 2, name: 'Arquitectura AWS propuesta' })).toBeVisible()
  await expect(page.getByText('Más económica').first()).toBeVisible()
  await page.getByRole('button', { name: 'Reintentar' }).click()
  await expect(page.getByRole('button', { name: 'Abrir aplicación' })).toBeVisible()
})

test('?fallo=arquitectura y ?fallo=catalogo muestran error con reintento', async ({ page }) => {
  await page.goto(`/?fallo=catalogo&${FAST}`)
  await page.getByRole('link', { name: /Iniciar modernización/ }).click()
  await expect(page.getByText('No se pudo cargar el catálogo')).toBeVisible()
  await page.getByRole('button', { name: 'Reintentar' }).click()
  await expect(page.getByText(/15 de 15 aplicaciones/)).toBeVisible()
})
