import { describe, expect, test } from 'bun:test'
import nextConfig from '../next.config'

type Redirect = { source: string; destination: string; permanent: boolean }

/** Path-to-regexp subset used in next.config.ts: `:name(regex)` and literal segments. */
function resolve(rules: Redirect[], path: string): string | null {
  for (const r of rules) {
    const names: string[] = []
    const pattern = r.source.replace(/:(\w+)\(([^)]*(?:\([^)]*\)[^)]*)*)\)/g, (_, n, rx) => {
      names.push(n)
      return `(${rx})`
    })
    const m = new RegExp(`^${pattern}$`).exec(path)
    if (!m) continue
    return names.reduce((d, n, i) => d.replace(`:${n}`, m[i + 1] ?? ''), r.destination)
  }
  return null
}

describe('redirects of client change 1', async () => {
  const rules = (await nextConfig.redirects?.()) as Redirect[]
  test.each([
    ['/project', '/portfolio'],
    ['/project/14-16-oakland-ave', '/project/14-16-oakland-avenue'],
    ['/project/361-central-ave', '/project/361-central-avenue'],
    ['/project/the-baxter', '/portfolio'],
    ['/project/project-04', '/portfolio'],
    ['/project/project-15', '/portfolio'],
    ['/127-congress-street', '/project/127-congress-street'],
    ['/14-16-oakland-avenue', '/project/14-16-oakland-avenue'],
  ])('%s → %s', (from, to) => {
    expect(resolve(rules, from)).toBe(to)
  })
  test.each(['/project/127-congress-street', '/project/14-16-oakland-avenue', '/project/361-central-avenue', '/project/project-16', '/portfolio'])(
    '%s is not redirected (no loop)',
    (path) => {
      expect(resolve(rules, path)).toBeNull()
    },
  )
})
