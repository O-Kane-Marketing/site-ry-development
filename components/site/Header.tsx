'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { MobileMenu } from '@/components/naranja/MobileMenu'
import { MAPS, PHONE, PHONE_HREF } from '@/lib/site/contact'
import { LogoSvg } from './Logo'
import { Roll } from './Roll'

const ITENS = [
  { rota: '/investors', texto: 'Investors' },
  { rota: '/buyers', texto: 'Buyers' },
  { rota: '/portfolio', texto: 'Portfolio' },
]

export function SiteHeader() {
  const pathname = usePathname()
  const noProjeto = pathname.startsWith('/project/')
  const atual = (rota: string) => ((noProjeto ? '/portfolio' : pathname) === rota ? 'page' : undefined)
  return (
    <header className={noProjeto ? 'nav dark nv' : 'nav nv'}>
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
      <button type="button" className="nmenu" data-menu aria-label="Open menu">
        Menu
      </button>
      <MobileMenu
        className="nvmm"
        ate={1023}
        links={[
          { href: '/investors', rotulo: 'Investors' },
          { href: '/buyers', rotulo: 'Buyers' },
          { href: '/portfolio', rotulo: 'Portfolio' },
          { href: '/contact', rotulo: 'Contact us' },
        ]}
      />
    </header>
  )
}

export function MobileNav() {
  const pathname = usePathname()
  const atual = (rota: string) => (pathname === rota ? 'page' : undefined)
  return (
    <div className="mnav" id="mnav" aria-hidden="true">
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
          <Link href="/" aria-current={atual('/')}>
            Home
          </Link>
        </li>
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
        <a href={MAPS} target="_blank" rel="noopener">
          15 Central Ave, Suite 202
          <br />
          Jersey City, NJ 07306
        </a>
        <a href={PHONE_HREF}>{PHONE}</a>
      </div>
    </div>
  )
}
