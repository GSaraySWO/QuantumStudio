import { expect, test } from '@playwright/test'

/** Rendimiento (tarea 16.3, Req 19.1, 19.6): solo Chromium permite limitar la red con el protocolo DevTools. */
test('el selector es visible en menos de 3 s con Fast 4G y sin solicitudes a terceros', async ({ page, browserName, context }) => {
  test.skip(browserName !== 'chromium', 'La limitación de red requiere Chromium')
  const client = await context.newCDPSession(page)
  await client.send('Network.enable')
  await client.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  })
  const external: string[] = []
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.hostname !== 'localhost' && url.protocol.startsWith('http')) external.push(request.url())
  })
  const start = Date.now()
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Quantum Studio' })).toBeVisible()
  expect(Date.now() - start).toBeLessThan(3000)
  expect(external).toEqual([])
})

test('ninguna pantalla del flujo hace solicitudes a hosts externos', async ({ page }) => {
  const external: string[] = []
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.protocol.startsWith('http') && url.hostname !== 'localhost') external.push(request.url())
  })
  await page.goto('/modernizacion/aplicaciones')
  await expect(page.getByText(/15 de 15 aplicaciones/)).toBeVisible()
  await page.goto('/nueva-app/origen')
  await expect(page.getByRole('radio').first()).toBeVisible()
  expect(external).toEqual([])
})
