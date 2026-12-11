import { describe, expect, test } from 'bun:test'
import { rollGroups } from '../components/site/Roll'
import {
  firstLookMailto,
  firstLookSubject,
  isFirstLookEmail,
  xgridAllLarge,
} from '../components/site/fx'

describe('rollGroups', () => {
  test('an e-mail splits after the @ so the line only breaks there', () => {
    expect(rollGroups('joe@rydevelopmentjc.com', true)).toEqual(['joe@', 'rydevelopmentjc.com'])
  })

  test('without the flag, or without an @ after the first letter, it is one group', () => {
    expect(rollGroups('joe@rydevelopmentjc.com', false)).toEqual(['joe@rydevelopmentjc.com'])
    expect(rollGroups('Get in touch', true)).toEqual(['Get in touch'])
    expect(rollGroups('@handle', true)).toEqual(['@handle'])
  })
})

describe('First Look', () => {
  const data = { who: 'Investing', beds: '3 Bedrooms', when: 'A year', email: 'ana@example.com' }

  test('e-mail validation follows the client rule', () => {
    expect(isFirstLookEmail('ana@example.com')).toBe(true)
    expect(isFirstLookEmail('ana@example.c')).toBe(false)
    expect(isFirstLookEmail('ana@example')).toBe(false)
    expect(isFirstLookEmail('ana @example.com')).toBe(false)
    expect(isFirstLookEmail('')).toBe(false)
  })

  test('the lead subject names the profile and the e-mail', () => {
    expect(firstLookSubject(data)).toBe('First Look · Investing · ana@example.com')
  })

  test('the mailto fallback goes to Joe with the sentence and the e-mail', () => {
    const url = firstLookMailto(data)
    expect(url.startsWith('mailto:joe@rydevelopmentjc.com?subject=First%20look&body=')).toBe(true)
    expect(decodeURIComponent(url.split('&body=')[1] ?? '')).toBe(
      'I’m Investing and looking for 3 Bedrooms within A year.\n\nMy email: ana@example.com',
    )
  })
})

describe('xgridAllLarge', () => {
  test('up to three portfolio cards are all large', () => {
    expect(xgridAllLarge(1)).toBe(true)
    expect(xgridAllLarge(3)).toBe(true)
    expect(xgridAllLarge(4)).toBe(false)
  })
})
