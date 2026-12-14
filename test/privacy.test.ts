import { describe, expect, test } from 'bun:test'
import { privacy } from '../lib/site/privacy'

/** The policy approved in the O'Kane policy generator (Ry Development, effective 2026-12-10). */
describe('privacy policy copy', () => {
  test('uses the approved company, date, law and contact', () => {
    expect(privacy.company).toBe('m2m ventures group llc')
    expect(privacy.effective).toBe('December 10, 2026')
    expect(privacy.governingLaw).toBe('New Jersey')
    expect(privacy.contact.email).toBe('info@rydevelopmentjc.com')
    expect(privacy.contact.address).toBe('15 Central Ave, Suite 202, Jersey City, NJ 07306')
  })

  test('has the approved sections in order', () => {
    expect(privacy.blocks.map((b) => b.title)).toEqual([
      'Introduction',
      'Information we collect',
      'How we use your information',
      'Meta (Facebook) Pixel',
      'Your privacy choices (California residents)',
      'Global Privacy Control (GPC)',
      'Data retention',
      'Your rights',
      'Data security',
      'Third-party links',
      "Children's privacy",
      'Changes to this Privacy Policy',
    ])
  })

  test('lists every device detail the approved text names', () => {
    expect(privacy.blocks[1]?.body.flat()).toContain('Device information and operating system')
  })

  test('names the company in the introduction', () => {
    expect(privacy.blocks[0]?.body[0]).toStartWith('Welcome to m2m ventures group llc')
  })
})
