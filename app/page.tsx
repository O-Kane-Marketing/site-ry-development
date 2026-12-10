import Link from 'next/link'
import type { CSSProperties } from 'react'
import { LightboxGroup } from '@/components/naranja/Lightbox'
import { SiteForm } from '@/components/naranja/SiteForm'
import { FooterSlot, HeaderSlot } from '@/components/site/Chrome'
import { Roll } from '@/components/site/Roll'
import { metadataPara } from '@/lib/naranja/metadata'

export const metadata = metadataPara('/')

const idx = (i: number) => ({ '--i': i }) as CSSProperties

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
const PILARES = [
  ['Think ahead', 'Solve it on paper, not on site.'],
  ['Touch everything', 'See it before we choose it.'],
  ['Set the standard', 'Then raise it.'],
  ['Say it straight', 'Honest answers, including the hard ones.'],
]
const INTERIORES = ['interior-4', 'interior-1', 'interior-2', 'interior-3', 'interior-4', 'interior-1']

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

export default function Home() {
  return (
    <div className="pg on" data-page="home" id="home-3" data-fx="3">
      <section className="hero">
        <div className="ph">
          <img src="/assets/img/hero-home.jpg" alt="" />
        </div>
        <HeaderSlot />
        <h1
          className="disp hero-t"
          aria-label="You’ll never see most of it. You’ll live with all of it."
        >
          <span className="hl l1">
            <span className="hw a0">
              <span style={idx(0)}>You’ll never see</span>
            </span>
          </span>
          <span className="hl l2">
            <span className="hw a">
              <span style={idx(1)}>Most of it.</span>
            </span>
            <span className="hw b mv">
              <span style={idx(2)}>You’ll live with</span>
            </span>
          </span>
          <span className="hl l3">
            <span className="hw c mv">
              <span style={idx(3)}>All of it.</span>
            </span>
          </span>
        </h1>
        <p className="lede">
          We exist to build homes that look like nothing else on the block and hold up to real life.
          The coats that need a place to live in July. The groceries and one free hand for the door.
          The morning when everyone needs the bathroom at once.
        </p>
        <a className="scroll" href="#" data-roll aria-label="scroll down to explore">
          <Roll text="scroll down to explore" />
          <svg className="dn" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 1.5v12M2.5 8.5 8 14l5.5-5.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </a>
      </section>

      <section className="why">
        <div className="wtop">
          <div className="eyebrow rv" style={{ '--d': '0ms' } as CSSProperties}>
            <Slash />
            Why Ry
          </div>
          <h2 className="disp ttl sp">
            <span className="ln" data-br="1">
              <span style={idx(0)}>Every inch planned.</span>
            </span>
            <span className="ln" data-br="1">
              <span style={idx(1)}>Every material touched.</span>
            </span>
            <span className="ln">
              <span style={idx(2)}>Every home worth the wait.</span>
            </span>
          </h2>
        </div>
        <div className="wbot">
          <div className="wl rv" style={{ '--d': '0ms' } as CSSProperties}>
            <div className="pager">
              <div className="rule run paused" />
              <div className="row">
                <div className="arrows">
                  <button type="button" aria-label="Previous">
                    <svg>
                      <use href="#arr-l" />
                    </svg>
                  </button>
                  <button type="button" aria-label="Next">
                    <svg>
                      <use href="#arr-r" />
                    </svg>
                  </button>
                </div>
                <span className="cnt">01/02</span>
              </div>
            </div>
            <div className="stat">
              <b>$200M</b>
              <span>in development completed</span>
            </div>
          </div>
          <div className="copy">
            <p className="rv" style={{ '--d': '0ms' } as CSSProperties}>
              Most new construction follows a formula: as many units as the lot allows, finishes that
              photograph well. We start somewhere else — where the coat goes, where the tree goes in
              December, which wall moves an inch so the tile lines up.
            </p>
            <p className="rv" style={{ '--d': '0ms' } as CSSProperties}>
              None of it shows up in a listing photo. You’ll notice it on an ordinary Tuesday, years
              after the sale.
            </p>
          </div>
        </div>
      </section>

      <div className="stack">
        <section className="rel3 homes3 relH">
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

        <section className="pil3 pilH">
          <div className="pqrule" />
          <p className="pq rvh">
            “We waited a year for their next building instead of buying something else. We’d do it
            again.”
          </p>
          <div className="eyebrow rvh ">
            <Slash />
            Yes, we thought about where the Christmas tree goes.
          </div>
          <div className="pils2 actgrp">
            {PILARES.map(([b, s], i) => (
              <span key={b} className={i === 0 ? 'pr ai rvh act' : 'pr ai rvh'}>
                <b>{b}</b>
                <small>{s}</small>
              </span>
            ))}
          </div>
        </section>
      </div>

      <section className="band ink b3 flow" aria-label="Eleven years of building it right">
        <div className="pin">
          <p className="disp r1" style={{ '--bx': '1440px' } as CSSProperties}>
            Eleven years of building it right
          </p>
          <p className="disp r2" style={{ '--bx2': '-2122px' } as CSSProperties}>
            Eleven years of building it right
          </p>
        </div>
      </section>

      <section className="look2 cream ctaink">
        <SiteForm formId="home-look2" botao="Send">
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

      <div className="fullimg ph">
        <img src="/assets/img/fullimg-new.jpg" alt="" />
      </div>

      <section className="inv">
        <h2 className="disp ttl rv sp" style={{ '--d': '0ms' } as CSSProperties}>
          <span className="ln" data-sp="1">
            <span style={idx(0)}>The thinking that shapes</span>
          </span>
          <span className="ln" data-sp="1">
            <span style={idx(1)}>a home also shapes</span>
          </span>
          <span className="ln">
            <span style={idx(2)}>how we run a project.</span>
          </span>
        </h2>
        <ol>
          <li className="rv" style={{ '--d': '0ms' } as CSSProperties}>
            <em>01</em>
            <span>Hands-on from sourcing to asset management</span>
          </li>
          <li className="rv" style={{ '--d': '110ms' } as CSSProperties}>
            <em>02</em>
            <span>A modern investor experience in a traditional industry</span>
          </li>
          <li className="rv" style={{ '--d': '220ms' } as CSSProperties}>
            <em>03</em>
            <span>Technology and transparency, working together</span>
          </li>
        </ol>
        <div className="panel">
          <div className="card rv" style={{ '--d': '0ms' } as CSSProperties}>
            <div className="lbl">Investor portal</div>
            <div className="tiles">
              <div className="tile">
                <b>4</b>
                <i>Active</i>
              </div>
              <div className="tile">
                <b>Q3</b>
                <i>Reported</i>
              </div>
              <div className="tile">
                <b>On plan</b>
                <i>Schedule</i>
              </div>
            </div>
            <div className="docs">
              <div className="doc">
                <Slash />
                <span>Quarterly report — 81 Hutton Street</span>
                <span className="f">PDF</span>
              </div>
              <div className="doc">
                <Slash />
                <span>Construction draw schedule</span>
                <span className="f">XLS</span>
              </div>
              <div className="doc">
                <Slash />
                <span>Capital account statement</span>
                <span className="f">PDF</span>
              </div>
            </div>
          </div>
        </div>
        <div className="btns rv" style={{ '--d': '0ms' } as CSSProperties}>
          <a className="btn fill mbtn" href="#" data-roll data-wipe="orange" aria-label="Investor login">
            <Roll text="Investor login" />
          </a>
        </div>
      </section>

      <section className="build3 buildH">
        <div className="eyebrow rvh ">
          <Slash />
          Follow the build
        </div>
        <h2 className="t48 ttl sp">
          <span className="ln" data-sp="1">
            <span style={idx(0)}>We have beautiful renders. And</span>
          </span>
          <span className="ln">
            <span style={idx(1)}>we execute beautiful homes.</span>
          </span>
        </h2>
        <LightboxGroup className="track t2 s3" rotulo="Follow the build">
          {INTERIORES.map((n, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static list
            <figure key={i} className="fig2 rvh">
              <div className="ph" data-lightbox data-lightbox-src={`/assets/img/${n}.jpg`}>
                <img src={`/assets/img/${n}.jpg`} alt="" />
              </div>
              <figcaption className="cap">
                <b>81 Hutton Street</b>
                <span>Residential</span>
              </figcaption>
            </figure>
          ))}
        </LightboxGroup>
      </section>

      <FooterSlot />
    </div>
  )
}
