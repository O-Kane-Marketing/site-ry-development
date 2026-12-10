'use client'

import { createContext, type ReactNode, useContext } from 'react'

const Ctx = createContext<{ header: ReactNode; footer: ReactNode }>({ header: null, footer: null })

export function ChromeProvider({
  header,
  footer,
  children,
}: {
  header: ReactNode
  footer: ReactNode
  children: ReactNode
}) {
  return <Ctx.Provider value={{ header, footer }}>{children}</Ctx.Provider>
}

export function HeaderSlot() {
  return <>{useContext(Ctx).header}</>
}

export function FooterSlot() {
  return <>{useContext(Ctx).footer}</>
}
