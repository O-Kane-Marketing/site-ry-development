import Link from 'next/link'
import type { CSSProperties } from 'react'
import { SiteForm } from '@/components/naranja/SiteForm'
import { FooterSlot, HeaderSlot } from '@/components/site/Chrome'
import { metadataPara } from '@/lib/naranja/metadata'

export const metadata = metadataPara('/portfolio')

const idx = (i: number) => ({ '--i': i }) as CSSProperties

const NUMEROS = [
  ['25–50', 'unit rental buildings, the next scale of the portfolio.'],
  ['03', 'years to get there, with the partners already on board.'],
  ['JC+', 'Jersey City first, and the markets around it.'],
]

const PROJETOS = [
  '127 Congress Street',
  '14-16 Oakland Ave',
  '361 Central Ave',
  'Project 04',
  'Project 05',
  'Project 06',
]
const FOTOS = ['home-1', 'home-3', 'home-2', 'home-1', 'home-3', 'home-2']
const DESCS = [
  'Four duplex residences behind a full-height window wall, each with its own private roof deck. There are 4 residences in total, with 3–4 bed duplex layouts, and delivery is set for Spring 2027.',
  'A corner building with deep bay windows and a shared garden. Homes are laid out around the coat closet first, the view second.',
  'Our next building is already on paper. Join the list and see the plans before anyone else does.',
  'Coming soon. Join the list to see the plans before anyone else does.',
  'Coming soon. Join the list to see the plans before anyone else does.',
  'Coming soon. Join the list to see the plans before anyone else does.',
]

const GALERIA: [string, string, boolean][] = [
  ['home-2', '81 Hutton Street', false],
  ['home-3', '127 Congress Street', false],
  ['home-2', 'The Baxter', true],
  ['home-3', '84 Manhattan Avenue', true],
  ['home-2', '47 Hancock Avenue', false],
  ['home-3', '17 Duncan Avenue', false],
  ['home-2', 'Project 07', true],
  ['home-3', 'Project 08', true],
  ['home-2', 'Project 09', false],
  ['home-3', 'Project 10', false],
  ['home-2', 'Project 11', true],
  ['home-3', 'Project 12', true],
  ['home-2', 'Project 13', false],
  ['home-3', 'Project 14', false],
  ['home-2', 'Project 15', true],
]

function Slash() {
  return (
    <svg className="sl">
      <use href="#slash" />
    </svg>
  )
}

function Dd({
  k,
  rotulo,
  opcoes,
  sufixo,
}: {
  k: string
  rotulo: string
  opcoes: string[]
  sufixo?: string
}) {
  return (
    <span className="dd" data-key={k} data-suffix={sufixo}>
      <u data-cursor="Choose" tabIndex={0} role="button" aria-haspopup="listbox" aria-expanded="false">
        {rotulo}
      </u>
      <ul role="listbox">
        {opcoes.map((o) => (
          <li key={o} tabIndex={0} role="option">
            {o}
          </li>
        ))}
      </ul>
    </span>
  )
}

export default function Portfolio() {
  return (
    <div className="pg on" data-page="portfolio" id="home-3" data-fx="3">
      <section className="hero hx">
        <div className="ph">
          <img src="/assets/img/fullimg-new.jpg" alt="" />
        </div>
        <HeaderSlot />
        <h1 className="disp hero-t" aria-label="Ahead of the trend, not chasing it.">
          <span className="hl l1">
            <span className="hw a0">
              <span style={idx(0)}>Ahead of the</span>
            </span>
          </span>
          <span className="hl l2">
            <span className="hw a">
              <span style={idx(1)}>trend, not</span>
            </span>
            <span className="hw b mv">
              <span style={idx(2)}>chasing it.</span>
            </span>
          </span>
        </h1>
      </section>

      <section className="xs cr xnum">
        <div className="eyebrow rvh ">
          <Slash />
          RY in numbers
        </div>
        <h2 className="disp ttl xh">
          Built
          <br />
          to scale.
        </h2>
        <div className="xg">
          {NUMEROS.map(([n, t]) => (
            <div key={n} className="xit big rvh">
              <em>{n}</em>
              <div className="tx">
                <p>{t}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rel3 homes3 relH xrel">
        <div className="eyebrow rvh ">
          <Slash />
          New homes, now releasing
        </div>
        <div className="rlist actgrp" id="rel">
          {PROJETOS.map((p, i) => (
            <Link
              key={p}
              className="rrow ai rvh"
              href="/project"
              prefetch={false}
              data-cursor="View Project"
              data-i={i}
            >
              {p}
            </Link>
          ))}
        </div>
        <Link
          className="rpic ph"
          href="/project"
          prefetch={false}
          data-cursor="View Project"
          aria-label="View project"
        >
          {FOTOS.map((f, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static list
            <span key={i} className="ph">
              <img src={`/assets/img/${f}.jpg`} alt="" />
            </span>
          ))}
        </Link>
        <div className="rdesc">
          {DESCS.map((d, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static list
            <p key={i}>{d}</p>
          ))}
        </div>
      </section>

      <section className="xs cr xgal">
        <div className="eyebrow rvh ">
          <Slash />
          The portfolio
        </div>
        <h2 className="disp ttl xh">Every home we’ve built.</h2>
        <div className="xgrid">
          {GALERIA.map(([img, nome, sm]) => (
            <Link
              key={nome}
              className={sm ? 'fig2 sm rvh' : 'fig2 rvh'}
              href="/project"
              prefetch={false}
              data-cursor="View Project"
            >
              <div className="ph">
                <img src={`/assets/img/${img}.jpg`} alt="" decoding="async" />
              </div>
              <figcaption className="cap">
                <span>{nome}</span>
                <span>Residential</span>
              </figcaption>
            </Link>
          ))}
        </div>
      </section>

      <section className="look2 cream ctaink cta-c">
        <SiteForm formId="portfolio-look2" botao="Send">
          <div className="eyebrow rvh ">
            <Slash />
            First Look
          </div>
          <h2 className="ttl" data-lines="inline">
            I’m{' '}
            <Dd
              k="who"
              rotulo="buying a home"
              opcoes={['Buying a Home', 'Investing', 'A broker']}
            />{' '}
            and looking for{' '}
            <Dd k="beds" rotulo="4 bedrooms" opcoes={['4 Bedrooms', '3 Bedrooms', '2 Bedrooms']} />{' '}
            within{' '}
            <Dd
              k="when"
              sufixo="."
              rotulo="6 months."
              opcoes={['6 Months', 'A year', 'No Rush']}
            />{' '}
            Send it to{' '}
            <input
              className="mail"
              type="email"
              name="email"
              placeholder="your email."
              aria-label="Your email"
              autoComplete="email"
            />{' '}
            <a className="cta" href="mailto:hello@ry.development">
              Let’s talk
              <span className="arw" aria-hidden="true">
                <svg viewBox="0 0 48 32">
                  <path d="M2 16h42M31 4l13 12-13 12" fill="none" stroke="currentColor" strokeWidth="4.5" />
                </svg>
                <svg viewBox="0 0 48 32">
                  <path d="M2 16h42M31 4l13 12-13 12" fill="none" stroke="currentColor" strokeWidth="4.5" />
                </svg>
              </span>
            </a>
          </h2>
        </SiteForm>
      </section>

      <FooterSlot />
    </div>
  )
}
