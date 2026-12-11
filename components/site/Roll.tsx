import type { CSSProperties } from 'react'

/**
 * Letter groups of a roll. An e-mail (`breakAfterAt`, the reference's `.copy` element) becomes two
 * groups, "name@" and the domain, so the line only breaks after the @ when it does not fit.
 */
export function rollGroups(text: string, breakAfterAt = false): string[] {
  const at = text.indexOf('@')
  if (!breakAfterAt || at <= 0) return [text]
  return [text.slice(0, at + 1), text.slice(at + 1)]
}

export function Roll({ text, breakAfterAt = false }: { text: string; breakAfterAt?: boolean }) {
  const groups = rollGroups(text, breakAfterAt)
  let index = 0
  const letters = (group: string) =>
    Array.from(group).map((ch) => {
      const i = index++
      return (
        <span key={i} className="c" data-c={ch} style={{ '--i': i } as CSSProperties}>
          {ch}
        </span>
      )
    })
  if (groups.length === 1) {
    return (
      <span className="roll" aria-hidden="true">
        {letters(text)}
      </span>
    )
  }
  return (
    <span className="roll rwrap" aria-hidden="true">
      {groups.map((group, g) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static groups
        <span key={g} className="rw">
          {letters(group)}
        </span>
      ))}
    </span>
  )
}
