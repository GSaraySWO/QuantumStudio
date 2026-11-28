import { expect, test } from '@playwright/test'

test.describe('Tokens de diseño en navegador real', () => {
  test('un elemento de muestra renderiza los tokens principales', async ({ page }) => {
    await page.goto('/')
    const result = await page.evaluate(() => {
      const sample = document.createElement('div')
      sample.className = 'bg-primary text-primary-foreground rounded-lg shadow-card border border-border'
      document.body.append(sample)
      const style = getComputedStyle(sample)
      const out = { background: style.backgroundColor, color: style.color, radius: style.borderRadius, shadow: style.boxShadow }
      sample.remove()
      return out
    })
    expect(result.background).not.toBe('rgba(0, 0, 0, 0)')
    expect(result.color).toBe('rgb(255, 255, 255)')
    expect(result.radius).not.toBe('0px')
    expect(result.shadow).not.toBe('none')
  })

  test('el anillo de foco es visible al navegar con teclado', async ({ page }) => {
    await page.goto('/')
    // Webkit omite los enlaces al tabular; se pasa a modalidad de teclado y se enfoca el enlace de forma explícita.
    await page.keyboard.press('Tab')
    const link = page.getByRole('link', { name: /Iniciar modernización/ })
    await link.focus()
    await expect(link).toBeFocused()
    const shadow = await link.evaluate((el) => getComputedStyle(el).boxShadow)
    expect(shadow).not.toBe('none')
  })

  test('no solicita fuentes, CDN ni analítica externas', async ({ page, baseURL }) => {
    const external: string[] = []
    page.on('request', (request) => {
      const url = request.url()
      if (!url.startsWith(baseURL ?? '') && !url.startsWith('data:') && !url.startsWith('blob:')) external.push(url)
    })
    await page.goto('/', { waitUntil: 'networkidle' })
    expect(external).toEqual([])
  })
})
