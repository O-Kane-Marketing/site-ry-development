import type { CSSProperties } from 'react'
import { DragRail } from '@/components/naranja/DragRail'
import { SiteForm } from '@/components/naranja/SiteForm'
import { FooterSlot, HeaderSlot } from '@/components/site/Chrome'
import { metadataPara } from '@/lib/naranja/metadata'
import { EMAIL } from '@/lib/site/contact'

export const metadata = metadataPara('/buyers')

const idx = (i: number) => ({ '--i': i }) as CSSProperties

const PILARES = [
  ['Think ahead', 'Solve it on paper, not on site.'],
  ['Touch everything', 'See it before we choose it.'],
  ['Set the standard', 'Then raise it.'],
  ['Say it straight', 'Honest answers, including the hard ones.'],
]

const PASSOS = [
  ['01', 'Find the site', 'We source lots and buildings ourselves, and walk each one before we make an offer.'],
  ['02', 'Design it on paper', 'Plans, sections and details are resolved before anything gets built.'],
  ['03', 'Get it approved', 'Zoning, planning board and permits, handled by our team from start to finish.'],
  [
    '04',
    'Build it ourselves',
    'We run the site day to day, with trades we trust and a budget we’ve already tested.',
  ],
  ['05', 'Walk it first', 'We go through every home with a punch list before a buyer ever sees it.'],
  ['06', 'Look after it', 'At closing, every home is handed over with its manuals and warranties in one place.'],
]

const COMPRAR = [
  [
    '01',
    'Tell us what you need',
    'Bedrooms, budget, timing. Send us your brief and we’ll tell you honestly if we have something that fits.',
  ],
  ['02', 'See it', 'Walk the home, or the plans, with us. Ask anything, including the hard questions.'],
  [
    '03',
    'Contract and closing',
    'We stay in touch with your attorney and your lender, so the dates you agree on are the dates that hold.',
  ],
  ['04', 'Keys', 'A final walk-through, the keys, and everything about your home in one place.'],
]

const SELETIVO = [
  ['01', 'The block', 'A home has to belong where it stands: scale, light and street.'],
  [
    '02',
    'The numbers',
    'Every cost is checked before we commit, so the budget holds once we are building.',
  ],
]

const DEPOIS = [
  ['01', 'Everything about your home', 'Spec sheets, manuals and warranty documents, organized and easy to find.'],
  [
    '02',
    'Warranty, explained',
    'What is covered, for how long and who to call. We walk you through it at closing.',
  ],
  ['03', 'One way to ask for help', 'One contact, one place to ask, so nothing gets lost after you move in.'],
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

function Lista({ itens }: { itens: string[][] }) {
  return (
    <div
      className="xl actgrp rvh rv"
      style={{ '--d': '0ms' } as CSSProperties}
    >
      {itens.map(([n, b, p], i) => (
        <div key={n} className={i === 0 ? 'xr act' : 'xr'}>
          <em>{n}</em>
          <div>
            <b>{b}</b>
            <div className="xd">
              <div>
                <p>{p}</p>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function Buyers() {
  return (
    <div className="pg on" data-page="buyers" id="home-3" data-fx="3">
      <section className="hero hx">
        <div className="ph">
          <img src="/assets/img/hero-buyers.webp" alt="" />
        </div>
        <HeaderSlot />
        <h1 className="disp hero-t" aria-label="The luxury is in the thinking behind it.">
          <span className="hl l1">
            <span className="hw a0">
              <span style={idx(0)}>The luxury is in</span>
            </span>
          </span>
          <span className="hl l2">
            <span className="hw a">
              <span style={idx(1)}>the thinking</span>
            </span>
            <span className="hw b mv">
              <span style={idx(2)}>behind it.</span>
            </span>
          </span>
        </h1>
      </section>

      <section className="xs cr xin">
        <div className="eyebrow rvh ">
          <Slash />
          Why we exist
        </div>
        <h2 className="disp ttl xh">Homes should be cool. They should also work.</h2>
        <p className="xp rvh">
          Homes that look like nothing else on the block, and hold up to real life — the stroller in
          the hallway, the tree in July, everyone needing the bathroom at once.
        </p>
        <div className="xim ph rvh">
          <img src="/assets/img/c127-living-2.webp" alt="" />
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

      <div className="fullimg ph">
        <img src="/assets/img/14o-rooftop.webp" alt="" />
      </div>

      <section className="xs dk xst">
        <div className="eyebrow rvh rv" style={{ '--d': '0ms' } as CSSProperties}>
          <Slash />
          From land to keys
        </div>
        <h2 className="disp ttl xh sp">
          <span className="ln" data-sp="1">
            <span style={idx(0)}>Every step</span>
          </span>
          <span className="ln">
            <span style={idx(1)}>stays with us.</span>
          </span>
        </h2>
        <div className="xg">
          {PASSOS.map(([n, b, p]) => (
            <div key={n} className="xit rvh rv" style={{ '--d': '0ms' } as CSSProperties}>
              <em>{n}</em>
              <div className="tx">
                <b>{b}</b>
                <p>{p}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="xpt">
        <section className="xs dk xsp">
          <div className="eyebrow rvh rv" style={{ '--d': '0ms' } as CSSProperties}>
            <Slash />
            Proud to hand over.
          </div>
          <h2 className="disp ttl xh sp">
            <span className="ln" data-sp="1">
              <span style={idx(0)}>Selective,</span>
            </span>
            <span className="ln">
              <span style={idx(1)}>on purpose.</span>
            </span>
          </h2>
          <p className="xpar rvh rv" style={{ '--d': '0ms' } as CSSProperties}>
            We pass on far more sites than we take. A site has to work for the block, the budget and
            the family who will live in it. If it doesn’t, we walk away.
          </p>
          <div className="xim ph rvh xmulti rv" style={{ '--d': '0ms' } as CSSProperties}>
            <img className="on" src="/assets/img/c127-living.webp" alt="" />
            <img src="/assets/img/c127-kitchen-unit2.webp" alt="" />
          </div>
          <Lista itens={SELETIVO} />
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

      <section className="xs cr xtrk">
        <div className="eyebrow rvh rv" style={{ '--d': '0ms' } as CSSProperties}>
          <Slash />
          From land to keys
        </div>
        <h2 className="disp ttl xh sp">
          <span className="ln" data-br="1">
            <span style={idx(0)}>Buying</span>
          </span>
          <span className="ln">
            <span style={idx(1)}>with Ry</span>
          </span>
        </h2>
        <div className="xvw rvh rv" data-cursor="Drag" style={{ '--d': '0ms' } as CSSProperties}>
          <DragRail rotulo="Buying with Ry">
            <div className="xtk">
              {COMPRAR.map(([n, b, p], i) => (
                <div key={n} className={i === 0 ? 'xit big on' : 'xit big'}>
                  <em>{n}</em>
                  <div className="tx">
                    <b>{b}</b>
                    <p>{p}</p>
                  </div>
                </div>
              ))}
            </div>
          </DragRail>
        </div>
      </section>

      <div className="xpt">
        <section className="xs cr xsp rt">
          <div className="eyebrow rvh rv" style={{ '--d': '0ms' } as CSSProperties}>
            <Slash />
            Still by your side
          </div>
          <h2 className="disp ttl xh sp">
            <span className="ln" data-sp="1">
              <span style={idx(0)}>After closing,</span>
            </span>
            <span className="ln">
              <span style={idx(1)}>we’re still here.</span>
            </span>
          </h2>
          <p className="xpar rvh rv" style={{ '--d': '0ms' } as CSSProperties}>
            Every home is handed over with its spec sheets, appliance manuals and warranty information
            in one place, so you never have to hunt for a piece of paper. If something needs
            attention, you know who to call.
          </p>
          <div className="xim ph rvh xmulti rv" style={{ '--d': '0ms' } as CSSProperties}>
            <img className="on" src="/assets/img/c127-bath-primary.webp" alt="" />
            <img src="/assets/img/c127-roof-deck.webp" alt="" />
            <img src="/assets/img/c127-bedroom.webp" alt="" />
          </div>
          <Lista itens={DEPOIS} />
        </section>
      </div>

      <section className="look2 cream ctaink cta-c">
        <SiteForm formId="buyers-look2" botao="Send">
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
            <a className="cta" href={`mailto:${EMAIL}`}>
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
