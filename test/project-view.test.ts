import { expect, test } from 'bun:test'
import { galleryImages, heroLabel, heroLines } from '../lib/site/project-view'

const base = { titulo: '127 Congress Street', campos: { location: [{ text: 'The Heights,' }, { text: 'Jersey City' }] } }

test('hero lines follow hero_title, ignoring blank lines and CRLF from the Studio', () => {
  expect(heroLines({ ...base, campos: { ...base.campos, hero_title: '127 Congress\r\nStreet\n' } })).toEqual(['127 Congress', 'Street'])
  expect(heroLines({ ...base, campos: { ...base.campos, hero_title: '  ' } })).toEqual(['127 Congress Street'])
  expect(heroLines({ ...base, campos: { ...base.campos, subtitle: '47 Hancock Avenue' } })).toEqual(['127 Congress Street', '47 Hancock Avenue'])
})

test('hero label reads title, neighborhood and city, as the HTML', () => {
  expect(heroLabel({ ...base, campos: { ...base.campos, hero_title: '127 Congress\nStreet' } })).toBe('127 Congress Street, The Heights, Jersey City')
  expect(heroLabel({ ...base, campos: { location: [], hero_title: 'A\nB' } })).toBe('127 Congress Street')
  expect(heroLabel({ ...base, campos: { ...base.campos, subtitle: '47 Hancock Avenue' } })).toBe('127 Congress Street, 47 Hancock Avenue')
})

test('gallery rows without an image (a Studio row with no upload) are left out', () => {
  const g = [{ image: { src: '/a.webp', alt: 'A' } }, {} as never, { image: { src: '', alt: '' } }]
  expect(galleryImages(g)).toEqual([{ src: '/a.webp', alt: 'A' }])
})
