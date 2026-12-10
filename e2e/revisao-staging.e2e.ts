/*
 * The `naranja-review` bar's tag in staging (T19, ADR-045; app: staging, which has the API URL, the
 * project and the key). The API is a stub: Playwright answers `toolbar.js` with a script that
 * records the attributes of its own tag, so nothing here reaches a real API.
 */
import { expect, test } from '@playwright/test'

const CHAVE = 'nwk_AAAAAAAAAAAAAAAAAAAAAA'
const PROJETO = '0190d2c0-0000-7000-8000-0000000000aa'
const API = 'http://localhost:3399'

type Estado = {
  api: string | null
  projeto: string | null
  chave: string | null
  locale: string | null
}

async function simularBarra(page: import('@playwright/test').Page) {
  const pedidos: string[] = []
  await page.route(`${API}/**`, async (route) => {
    pedidos.push(route.request().url())
    await route.fulfill({
      contentType: 'text/javascript',
      body: `
        const t = document.currentScript || document.getElementById('nw-revisao');
        window.__nwBarra = {
          api: t && t.dataset.api,
          projeto: t && t.dataset.project,
          chave: t && t.dataset.key,
          locale: t && t.dataset.locale,
        };`,
    })
  })
  return pedidos
}

test('the page carries one async script tag with the API, the project, the key and the locale', async ({
  page,
}) => {
  const pedidos = await simularBarra(page)
  await page.goto('/padroes-naranja')
  const tag = page.locator('script#nw-revisao')
  await expect(tag).toHaveCount(1)
  await expect(tag).toHaveAttribute('src', `${API}/revisao/toolbar.js`)
  await expect(tag).toHaveAttribute('data-api', `${API}/revisao`)
  await expect(tag).toHaveAttribute('data-project', PROJETO)
  await expect(tag).toHaveAttribute('data-key', CHAVE)
  await expect(tag).toHaveAttribute('data-locale', 'pt-BR')
  // It is loaded after `load` and ran: the bar got its attributes.
  await expect
    .poll(() => page.evaluate(() => (window as { __nwBarra?: Estado }).__nwBarra?.chave))
    .toBe(CHAVE)
  expect(await page.evaluate(() => (window as { __nwBarra?: Estado }).__nwBarra)).toEqual({
    api: `${API}/revisao`,
    projeto: PROJETO,
    chave: CHAVE,
    locale: 'pt-BR',
  })
  expect(pedidos).toEqual([`${API}/revisao/toolbar.js`])
})

test('the script does not block the page: the site works with the bar failing to load', async ({
  page,
}) => {
  await page.route(`${API}/**`, (route) => route.abort('connectionrefused'))
  const erros: string[] = []
  page.on('pageerror', (e) => erros.push(e.message))
  await page.goto('/padroes-naranja')
  await page.getByTestId('link-b').click()
  await expect(page).toHaveURL('/padroes-naranja/b')
  await expect(page.locator('body')).toBeVisible()
  expect(erros).toEqual([])
})

test('client-side navigation keeps a single tag and does not load the script again', async ({
  page,
}) => {
  const pedidos = await simularBarra(page)
  await page.goto('/padroes-naranja')
  await expect(page.locator('script#nw-revisao')).toHaveCount(1)
  await page.getByTestId('link-b').click()
  await expect(page).toHaveURL('/padroes-naranja/b')
  await expect(page.locator('script#nw-revisao')).toHaveCount(1)
  expect(pedidos).toHaveLength(1)
})
