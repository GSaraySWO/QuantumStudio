import { expect, test } from '@playwright/test'
import { expectNoHorizontalOverflow, FAST } from './helpers'
import { VIEWPORTS } from './viewports'

const WIDTHS = ['mobileSmall', 'mobile', 'tablet', 'laptop', 'desktop', 'ultrawide'] as const

for (const name of WIDTHS) {
  test(`el catálogo y el origen no desbordan a ${VIEWPORTS[name].width} px y la navegación es la esperada`, async ({ page }) => {
    await page.setViewportSize(VIEWPORTS[name])
    await page.goto(`/?${FAST}`)
    const width = VIEWPORTS[name].width
    if (width < 1024) await expect(page.getByRole('button', { name: 'Abrir menú' })).toBeVisible()
    else await expect(page.getByRole('navigation', { name: 'Navegación principal' })).toBeVisible()
    await expectNoHorizontalOverflow(page)

    await page.goto(`/modernizacion/aplicaciones?${FAST}`)
    await expect(page.getByText(/15 de 15 aplicaciones/)).toBeVisible()
    if (width < 1024) await expect(page.getByRole('table')).toHaveCount(0)
    else await expect(page.getByRole('table')).toBeVisible()
    if (width < 768) await expect(page.getByRole('button', { name: /^Filtros/ })).toBeVisible()
    else await expect(page.getByRole('combobox', { name: 'Tecnología' })).toBeVisible()
    await expectNoHorizontalOverflow(page)

    await page.goto(`/nueva-app/origen?${FAST}`)
    await expect(page.getByRole('radiogroup', { name: 'Plantillas de aplicación' }).getByRole('radio')).toHaveCount(8)
    await page.getByRole('tab', { name: 'Aplicación personalizada' }).click()
    await expectNoHorizontalOverflow(page)
  })
}

test('los controles táctiles miden al menos 44 px en móvil', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.mobile)
  await page.goto('/modernizacion/aplicaciones')
  await expect(page.getByText(/15 de 15 aplicaciones/)).toBeVisible()
  for (const locator of [page.getByRole('button', { name: /^Filtros/ }), page.getByRole('button', { name: /Iniciar evaluación/ }), page.getByRole('button', { name: 'Inicio', exact: true })]) {
    const box = await locator.boundingBox()
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(43.5)
  }
})

test('la barra de progreso sigue visible mientras se desplaza la evaluación en móvil', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.mobile)
  await page.goto('/modernizacion/aplicaciones')
  await page.getByRole('radio').first().check()
  await page.getByRole('button', { name: /Iniciar evaluación/ }).click()
  const bar = page.getByRole('progressbar')
  await expect(bar).toBeInViewport()
  await page.mouse.wheel(0, 600)
  await expect(bar).toBeInViewport()
})

/** Mediana de varias mediciones: una sola muestra en una máquina con varios navegadores en paralelo es ruidosa. */
const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]!

/** Mide desde el evento hasta que el DOM refleja el cambio (Req 19.2: interacciones sin servicio en menos de 100 ms). */
test('la regla de 100 ms: buscar y cambiar de pestaña responden de inmediato', async ({ page }) => {
  await page.goto('/modernizacion/aplicaciones')
  await expect(page.getByText(/15 de 15 aplicaciones/)).toBeVisible()
  const searchSamples: number[] = []
  // Se alterna con la búsqueda vacía para que cada cambio modifique el contador (15 de 15 frente a un subconjunto).
  for (const term of ['java', '', 'cobol', '', 'php']) {
    searchSamples.push(
      await page.evaluate(
        (value) =>
          new Promise<number>((resolve) => {
            const input = document.querySelector<HTMLInputElement>('#catalog-search')
            const counter = Array.from(document.querySelectorAll('[role="status"]')).find((n) => /de 15 aplicaciones/.test(n.textContent ?? ''))
            if (!input || !counter) throw new Error('sin buscador o contador')
            const start = performance.now()
            const observer = new MutationObserver(() => {
              observer.disconnect()
              resolve(performance.now() - start)
            })
            observer.observe(counter, { childList: true, subtree: true, characterData: true })
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, value)
            input.dispatchEvent(new Event('input', { bubbles: true }))
          }),
        term,
      ),
    )
  }
  expect(median(searchSamples)).toBeLessThan(100)

  await page.goto('/nueva-app/origen')
  await expect(page.getByRole('radio').first()).toBeVisible()
  const tabSamples: number[] = []
  for (const label of ['Aplicación personalizada', 'Plantillas', 'Aplicación personalizada', 'Plantillas', 'Aplicación personalizada']) {
    tabSamples.push(
      await page.evaluate(
        (name) =>
          new Promise<number>((resolve) => {
            const tab = Array.from(document.querySelectorAll<HTMLElement>('[role="tab"]')).find((t) => t.textContent === name)
            if (!tab) throw new Error('sin pestaña')
            const start = performance.now()
            const observer = new MutationObserver(() => {
              if (tab.getAttribute('aria-selected') !== 'true') return
              observer.disconnect()
              resolve(performance.now() - start)
            })
            observer.observe(tab, { attributes: true })
            tab.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }))
            tab.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 }))
          }),
        label,
      ),
    )
  }
  expect(median(tabSamples)).toBeLessThan(100)
})
test('en horizontal y con zoom del 200 % (ancho efectivo de 320 px) el aviso de personalizados sigue visible', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 320 })
  await page.goto('/nueva-app/origen')
  await page.getByRole('tab', { name: 'Aplicación personalizada' }).click()
  await page.evaluate(() => {
    document.documentElement.style.zoom = '2'
  })
  await expect(page.getByRole('heading', { name: 'Próximamente', exact: true })).toBeVisible()
  await expectNoHorizontalOverflow(page)
  await expect(page.getByRole('button', { name: 'Generar aplicación' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Generar aplicación' })).toBeDisabled()
})

test('las tarjetas del selector se apilan en móvil y quedan lado a lado en escritorio', async ({ page }) => {
  const cards = () => page.getByRole('heading', { level: 2 })
  await page.setViewportSize(VIEWPORTS.mobile)
  await page.goto('/')
  let [a, b] = await Promise.all([cards().nth(0).boundingBox(), cards().nth(1).boundingBox()])
  expect(b!.y).toBeGreaterThan(a!.y + a!.height)
  await page.setViewportSize(VIEWPORTS.desktop)
  ;[a, b] = await Promise.all([cards().nth(0).boundingBox(), cards().nth(1).boundingBox()])
  expect(Math.abs(b!.y - a!.y)).toBeLessThan(5)
  expect(b!.x).toBeGreaterThan(a!.x)
})

test('el diagrama de arquitectura y la tabla de costos cambian de variante según el ancho', async ({ page }) => {
  for (const [width, table] of [[375, false], [768, true], [1280, true]] as const) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/nueva-app/origen?velocidad=10')
    await page.getByRole('radiogroup', { name: 'Plantillas de aplicación' }).getByRole('radio').first().check()
    await page.getByRole('button', { name: 'Generar aplicación' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Desarrollo: resultado' })).toBeVisible({ timeout: 25_000 })
    await expect(page.getByRole('heading', { level: 2, name: 'Comparación de costos por región' })).toBeVisible()
    await expect(page.getByText('Resumen de costos mensuales')).toBeVisible()
    await expect(page.getByRole('table', { name: /Costo mensual estimado por servicio y región/ })).toHaveCount(table ? 1 : 0)
    await expect(page.getByRole('img', { name: /Diagrama de arquitectura de/ })).toBeVisible()
    await expectNoHorizontalOverflow(page)
  }
})



