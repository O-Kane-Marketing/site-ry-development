import { describe, expect, test } from 'bun:test'
import { planoDeRevisao } from '../lib/naranja/revisao'

const CHAVE = `nwk_${'a'.repeat(22)}`
const PROJETO = '0190d2c0-0000-7000-8000-0000000000aa'
const STAGING = {
  NEXT_PUBLIC_SITE_ENV: 'staging',
  NEXT_PUBLIC_NW_REVISAO_URL: 'https://api.naranja.example',
  NEXT_PUBLIC_NW_REVISAO_PROJETO: PROJETO,
  NEXT_PUBLIC_NW_REVISAO_CHAVE: CHAVE,
}

describe('planoDeRevisao: the bar is a staging thing (ADR-045 item 14)', () => {
  test('staging with the API URL, the project and the key: the tag with API, project and key', () => {
    expect(planoDeRevisao(STAGING)).toEqual({
      src: 'https://api.naranja.example/revisao/toolbar.js',
      api: 'https://api.naranja.example/revisao',
      projeto: PROJETO,
      chave: CHAVE,
    })
  })

  // A key that leaked into production, or into the general preview: still no tag, whatever else.
  test.each(['production', 'preview', undefined, '', 'Staging', 'prod'])(
    'SITE_ENV=%p: no tag, even with every variable set',
    (SITE_ENV) => {
      expect(planoDeRevisao({ ...STAGING, NEXT_PUBLIC_SITE_ENV: SITE_ENV })).toBeNull()
    },
  )

  test('no key, a malformed key, no project, a project that is not a uuid, or no API URL: no tag', () => {
    expect(planoDeRevisao({ ...STAGING, NEXT_PUBLIC_NW_REVISAO_CHAVE: undefined })).toBeNull()
    expect(planoDeRevisao({ ...STAGING, NEXT_PUBLIC_NW_REVISAO_CHAVE: '' })).toBeNull()
    expect(planoDeRevisao({ ...STAGING, NEXT_PUBLIC_NW_REVISAO_CHAVE: 'nwk_curta' })).toBeNull()
    expect(
      planoDeRevisao({ ...STAGING, NEXT_PUBLIC_NW_REVISAO_CHAVE: `nwr_${'a'.repeat(43)}` }),
    ).toBeNull()
    expect(planoDeRevisao({ ...STAGING, NEXT_PUBLIC_NW_REVISAO_PROJETO: undefined })).toBeNull()
    expect(planoDeRevisao({ ...STAGING, NEXT_PUBLIC_NW_REVISAO_PROJETO: 'meu-site' })).toBeNull()
    expect(
      planoDeRevisao({ ...STAGING, NEXT_PUBLIC_NW_REVISAO_PROJETO: PROJETO.toUpperCase() }),
    ).toBeNull()
    expect(planoDeRevisao({ ...STAGING, NEXT_PUBLIC_NW_REVISAO_URL: undefined })).toBeNull()
  })

  test('the API URL has to be an https origin (http only for a developer machine)', () => {
    for (const url of [
      'http://api.naranja.example',
      'https://api.naranja.example/x',
      'javascript:alert(1)',
      'não é url',
      'https://u:p@a.example',
      '//api.naranja.example',
    ]) {
      expect(planoDeRevisao({ ...STAGING, NEXT_PUBLIC_NW_REVISAO_URL: url })).toBeNull()
    }
    expect(
      planoDeRevisao({ ...STAGING, NEXT_PUBLIC_NW_REVISAO_URL: 'http://localhost:8000/' })?.src,
    ).toBe('http://localhost:8000/revisao/toolbar.js')
    expect(
      planoDeRevisao({ ...STAGING, NEXT_PUBLIC_NW_REVISAO_URL: 'https://api.naranja.example/' })
        ?.api,
    ).toBe('https://api.naranja.example/revisao')
  })

  test('the ruler and the agent build with none of the variables: no plan', () => {
    expect(planoDeRevisao({})).toBeNull()
    expect(planoDeRevisao({ NEXT_PUBLIC_SITE_ENV: 'preview' })).toBeNull()
  })
})
