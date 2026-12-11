import { expect, test } from 'bun:test'
import { metadataPara } from '../lib/naranja/metadata'

test('every page shares the client share image on Open Graph and X', () => {
  for (const rota of ['/', '/portfolio', '/project/127-congress-street']) {
    const m = metadataPara(rota) as {
      openGraph?: { images?: { url: string; width: number; height: number; alt: string }[] }
      twitter?: { card?: string; images?: string[] }
    }
    expect(m.openGraph?.images?.[0]).toEqual({
      url: '/og-image.jpg',
      width: 1200,
      height: 630,
      alt: 'Ry Development — You’ll never see most of it. You’ll live with all of it.',
    })
    expect(m.twitter?.card).toBe('summary_large_image')
    expect(m.twitter?.images).toEqual(['/og-image.jpg'])
  }
})
