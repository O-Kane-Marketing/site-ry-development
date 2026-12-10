'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { LogoSvg } from './Logo'
import { Roll } from './Roll'

const ITENS = [
  { rota: '/investors', texto: 'Investors' },
  { rota: '/buyers', texto: 'Buyers' },
  { rota: '/portfolio', texto: 'Portfolio' },
]

export function SiteHeader() {
  const pathname = usePathname()
  const atual = (rota: string) => (pathname === rota ? 'page' : undefined)
  return (
    <header className="nav nv">
      <Link className="logo" href="/" aria-label="Ry Development">
        <LogoSvg />
      </Link>
      <ul className="nvl">
        {ITENS.map((i) => (
          <li key={i.rota}>
            <Link className="ng" href={i.rota} data-roll aria-label={i.texto} aria-current={atual(i.rota)}>
              <Roll text={i.texto} />
            </Link>
          </li>
        ))}
      </ul>
      <Link
        className="ng nct"
        href="/contact"
        data-roll
        aria-label="Contact us"
        aria-current={atual('/contact')}
      >
        <Roll text="Contact us" />
      </Link>
      <button
        type="button"
        className="nmenu"
        data-menu
        aria-label="Open menu"
        aria-controls="mnav"
        aria-expanded="false"
      >
        Menu
      </button>
    </header>
  )
}

export function MobileNav() {
  const pathname = usePathname()
  const atual = (rota: string) => (pathname === rota ? 'page' : undefined)
  const [aberto, setAberto] = useState(false)

  // fx.ts opens and closes the menu with html.menu-open; the a11y state follows it.
  useEffect(() => {
    const root = document.documentElement
    const sync = () => {
      const o = root.classList.contains('menu-open')
      setAberto(o)
      for (const b of document.querySelectorAll('[data-menu]')) b.setAttribute('aria-expanded', String(o))
    }
    sync()
    const mo = new MutationObserver(sync)
    mo.observe(root, { attributes: true, attributeFilter: ['class'] })
    return () => mo.disconnect()
  }, [])

  return (
    <div className="mnav" id="mnav" aria-hidden={!aberto}>
      <div className="mtop">
        <span className="logo">
          <LogoSvg />
        </span>
        <button type="button" className="mclose" data-menu-close>
          Close
        </button>
      </div>
      <ul>
        <li>
          <Link href="/investors" aria-current={atual('/investors')}>
            Investors
          </Link>
        </li>
        <li>
          <Link href="/buyers" aria-current={atual('/buyers')}>
            Buyers
          </Link>
        </li>
        <li>
          <Link href="/portfolio" aria-current={atual('/portfolio')}>
            Portfolio
          </Link>
        </li>
        <li>
          <Link href="/contact" aria-current={atual('/contact')}>
            Contact us
          </Link>
        </li>
      </ul>
      <div className="minfo">
        <span>15 Central Ave, Suite 202, Jersey City, NJ 07306</span>
        <span>(201) 000-0000</span>
      </div>
    </div>
  )
}
