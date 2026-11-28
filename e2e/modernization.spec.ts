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
    await expect(page.getByRole('list', { name: 'Pasos de la simulación' }).getByRole('listitem')).toHaveCount(8)
    await expectNoHorizontalOverflow(page)

    // Navega sola al informe (en menos de 2 s tras completar).
    await expect(page.getByRole('heading', { level: 1, name: 'Modernización: informe' })).toBeVisible({ timeout: 20_000 })
    await expect(page.getByText('Motor de evaluación simulado').first()).toBeVisible()
    await expect(page.getByText('Contenido de ejemplo (marcador de posición)')).toBeVisible()
    await expect(page.getByText('Paso 3 de 3')).toBeVisible()
    await expectNoHorizontalOverflow(page)

    await page.getByRole('button', { name: 'Reiniciar' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Quantum Studio' })).toBeVisible()
    expect(errors).toEqual([])
  })
}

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
  await page.getByRole('alertdialog').getByRole('button', { name: 'Cancelar simulación' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Quantum Studio' })).toBeVisible()
})



