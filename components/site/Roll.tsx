import type { CSSProperties } from 'react'

export function Roll({ text }: { text: string }) {
  return (
    <span className="roll" aria-hidden="true">
      {Array.from(text).map((ch, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static letters
        <span key={i} className="c" data-c={ch} style={{ '--i': i } as CSSProperties}>
          {ch}
        </span>
      ))}
    </span>
  )
}
