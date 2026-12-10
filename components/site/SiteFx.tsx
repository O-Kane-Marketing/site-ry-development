'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { initSite } from './fx'

const DOCUMENTOS: Record<string, string> = {
  '/': 'index.html',
  '/buyers': 'buyers.html',
  '/contact': 'contact.html',
  '/investors': 'investors.html',
  '/portfolio': 'portfolio.html',
}

export function SiteFx() {
  const pathname = usePathname()
  useEffect(() => {
    document.body.setAttribute('data-document', DOCUMENTOS[pathname] ?? (pathname.startsWith('/project/') ? 'project.html' : 'index.html'))
    try {
      return initSite()
    } catch (e) {
      console.error(e)
    }
  }, [pathname])
  return null
}
