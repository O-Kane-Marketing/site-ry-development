/*
 * No review bar outside staging (T19, ADR-045 item 14; apps: preview, direto = production). The
 * `direto` app is built with the API URL, the project and the key set ON PURPOSE, as if they had
 * leaked into production: it still renders no tag, makes no request to the API, and its HTML and
 * client files carry neither the key, the project nor the script path.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'

const CHAVE = 'nwk_AAAAAAAAAAAAAAAAAAAAAA'
const PROJETO = '0190d2c0-0000-7000-8000-0000000000aa'
const API = 'http://localhost:3399'

/** Every file under a folder (the build output of this app). */
function arquivos(pasta: string): string[] {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome)
    return statSync(caminho).isDirectory() ? arquivos(caminho) : [caminho]
  })
}

test('no tag, no request to the API, the bar is not in the DOM', async ({ page }) => {
  const pedidos: string[] = []
  page.on('request', (r) => pedidos.push(r.url()))
  const html = await (await page.goto('/padroes-naranja'))?.text()
  await page.getByTestId('link-b').click()
  await expect(page).toHaveURL('/padroes-naranja/b')
  await page.waitForTimeout(800)
  await expect(page.locator('script#nw-revisao, script[src*="toolbar.js"], [id^="nw-revisao"]')).toHaveCount(0)
  expect(html).not.toContain('toolbar.js')
  expect(html).not.toContain(CHAVE)
  expect(html).not.toContain(PROJETO)
  expect(pedidos.filter((u) => u.startsWith(API) || u.includes('/revisao'))).toEqual([])
  expect(await page.evaluate(() => (window as { __nwBarra?: unknown }).__nwBarra)).toBeUndefined()
})

test('the build output: the HTML and the client files have no key, no project and no bar script path', async ({}, info) => {
  // One build per project (playwright.config.ts: NW_DIST_DIR = .next-e2e/<project>).
  const dist = join(process.cwd(), '.next-e2e', info.project.name)
  const cliente = [...arquivos(join(dist, 'static')), ...arquivos(join(dist, 'server')).filter((f) => f.endsWith('.html'))]
  expect(cliente.length).toBeGreaterThan(0)
  for (const arquivo of cliente) {
    const texto = readFileSync(arquivo, 'utf8')
    expect({ arquivo, chave: texto.includes(CHAVE) }).toEqual({ arquivo, chave: false })
    expect({ arquivo, barra: texto.includes('toolbar.js') }).toEqual({ arquivo, barra: false })
    expect({ arquivo, projeto: texto.includes(PROJETO) }).toEqual({ arquivo, projeto: false })
    expect({ arquivo, api: texto.includes(API) }).toEqual({ arquivo, api: false })
  }
  info.annotations.push({ type: 'arquivos', description: String(cliente.length) })
})
