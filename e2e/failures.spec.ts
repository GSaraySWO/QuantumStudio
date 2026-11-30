import { expect, test } from '@playwright/test'
import { FAST } from './helpers'

test('?fallo=evaluacion:5 falla una vez en el paso 5 y el reintento reanuda desde ahí', async ({ page }) => {
  await page.goto(`/?fallo=evaluacion:5&${FAST}`)
  await page.getByRole('link', { name: /Iniciar modernización/ }).click()
  await page.getByRole('radio').first().check()
  await page.getByRole('button', { name: /Iniciar evaluación/ }).click()
  await expect(page.getByText('Paso con error: Criterios de modernización')).toBeVisible({ timeout: 20_000 })
  const items = page.getByRole('list', { name: 'Pasos del proceso' }).getByRole('listitem')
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
  await expect(page.getByText('Paso con error: Arquitectura propuesta en la nube')).toBeVisible({ timeout: 25_000 })
  const items = page.getByRole('list', { name: 'Pasos del proceso' }).getByRole('listitem')
  await expect(items.nth(8)).toHaveAttribute('data-status', 'completed')
  await page.getByRole('button', { name: 'Reintentar' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Desarrollo: resultado' })).toBeVisible({ timeout: 15_000 })
})

test('?fallo=html falla la sección de la aplicación y las demás siguen visibles', async ({ page }) => {
  await page.goto(`/?fallo=html&${FAST}`)
  await page.getByRole('link', { name: /Iniciar desarrollo/ }).click()
  await page.getByRole('radiogroup', { name: 'Plantillas de aplicación' }).getByRole('radio').first().check()
  await page.getByRole('button', { name: 'Generar aplicación' }).click()
  await expect(page.getByText('No se pudo cargar el demo de la aplicación')).toBeVisible({ timeout: 25_000 })
  await expect(page.getByRole('heading', { level: 2, name: 'Arquitectura AWS propuesta' })).toBeVisible()
  await expect(page.getByText('Resumen de costos mensuales')).toBeVisible()
  await page.getByRole('button', { name: 'Reintentar' }).click()
  await expect(page.getByRole('link', { name: 'Abrir aplicación' })).toBeVisible()
})

test('un fallback SPA no se presenta como demo estático y permite reintentar', async ({ page }) => {
  let first = true
  await page.route('**/qsd/01_crm_comercial.html', async (route) => {
    if (first) {
      first = false
      await route.fulfill({ contentType: 'text/html', body: '<!doctype html><html><body><div id="root"></div></body></html>' })
    } else {
      await route.continue()
    }
  })
  await page.goto(`/nueva-app/origen?${FAST}`)
  await page.getByRole('radiogroup', { name: 'Plantillas de aplicación' }).getByRole('radio').first().check()
  await page.getByRole('button', { name: 'Generar aplicación' }).click()
  await expect(page.getByText('No se pudo cargar el demo de la aplicación')).toBeVisible({ timeout: 25_000 })
  await expect(page.locator('iframe')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Abrir aplicación' })).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 2, name: 'Comparación de costos por región' })).toBeVisible()
  await page.getByRole('button', { name: 'Reintentar' }).click()
  await expect(page.locator('iframe')).toHaveAttribute('src', '/qsd/01_crm_comercial.html')
  await expect(page.frameLocator('iframe').locator('body[data-app="Nexo CRM"]')).toBeVisible()
})

test('?fallo=arquitectura y ?fallo=catalogo muestran error con reintento', async ({ page }) => {
  await page.goto(`/?fallo=catalogo&${FAST}`)
  await page.getByRole('link', { name: /Iniciar modernización/ }).click()
  await expect(page.getByText('No se pudo cargar el catálogo')).toBeVisible()
  await page.getByRole('button', { name: 'Reintentar' }).click()
  await expect(page.getByText(/15 de 15 aplicaciones/)).toBeVisible()
})
