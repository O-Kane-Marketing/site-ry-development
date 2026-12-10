import Link from 'next/link'
import type { CSSProperties } from 'react'
import { SiteForm } from '@/components/naranja/SiteForm'
import { FooterSlot, HeaderSlot } from '@/components/site/Chrome'
import { ProjectGallery } from '@/components/site/project/ProjectGallery'
import { Roll } from '@/components/site/Roll'
import { metadataPara } from '@/lib/naranja/metadata'

export const metadata = metadataPara('/project')

const idx = (i: number) => ({ '--i': i }) as CSSProperties

const NUMEROS = [
  ['homes', '7 condominiums'],
  ['layouts', '3–4 bedrooms'],
  ['completed', '2022'],
  ['status', 'Sold out'],
]

const DESTAQUES = [
  ['01', 'Seven layouts, not one'],
  ['02', 'A private storage room in every home'],
  ['03', 'Two roof decks on the top floor'],
]

const GALERIA = ['/assets/img/home-2.jpg', '/assets/img/home-1.jpg', '/assets/img/home-3.jpg']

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

export default function Project() {
  return (
    <div className="pg on" data-page="project" id="home-3" data-fx="3">
      <section className="hero pjh">
        <HeaderSlot />
        <div className="pjt">
          <h1 className="disp hero-t" aria-label="The Baxter, 47 Hancock Avenue">
            <span className="hl l1">
              <span className="hw a0">
                <span style={idx(0)}>The Baxter</span>
              </span>
            </span>
            <span className="hl l2">
              <span className="hw a">
                <span style={idx(1)}>47 Hancock Avenue</span>
              </span>
            </span>
            <span className="hl l3">
              <span className="hw b mv loc">
                <span style={idx(2)}>The Heights,</span>
              </span>
              <span className="hw b mv loc">
                <span style={idx(3)}>Jersey City</span>
              </span>
            </span>
          </h1>
        </div>
        <div className="pjm">
          <div className="eyebrow rvh ">
            <Slash />
            Project in numbers
          </div>
          <div className="pjd">
            {NUMEROS.map(([a, b]) => (
              <div key={a} className="pjr">
                <span>{a}</span>
                <span>{b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pjimg">
        <div className="ph">
          <img src="/assets/img/home-1.jpg" alt="" />
        </div>
      </section>

      <section className="xs cr pjov">
        <div className="eyebrow rvh ">
          <Slash />
          Overview
        </div>
        <h2 className="disp ttl xh">Seven homes, each laid out for the people who bought it.</h2>
        <div className="pjb">
          <p className="pjp rvh">
            Seven condominiums on one Heights lot, each customised for its buyer during construction:
            layouts chosen on paper, walked while framed.
          </p>
          <ul className="pjl rvh">
            {DESTAQUES.map(([n, t]) => (
              <li key={n}>
                <em>{n}</em>
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <div className="xbtn">
            <a className="btn mbtn" href="#" data-roll data-wipe="ink" aria-label="Visit the project site">
              <Roll text="Visit the project site" />
            </a>
          </div>
        </div>
      </section>

      <section className="pjg" aria-label="Project gallery">
        <ProjectGallery imagens={GALERIA} />
      </section>

      <section className="xs dk pjmore">
        <div className="eyebrow rvh ">
          <Slash />
          Completed
        </div>
        <h2 className="disp ttl xh">
          More from
          <br />
          the portfolio
        </h2>
        <div className="pjgrid">
          {[0, 1, 2].map((i) => (
            <Link key={i} className="fig2 sm rvh" href="/project" data-cursor="View Project">
              <div className="ph">
                <img src="/assets/img/home-2.jpg" alt="" />
              </div>
              <figcaption className="cap">
                <span>81 Hutton Street</span>
                <span>Residential</span>
              </figcaption>
            </Link>
          ))}
        </div>
      </section>

      <section className="look2 cream ctaink cta-c cta-dk">
        <SiteForm formId="project-look2" botao="Send">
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
