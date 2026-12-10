import type { CSSProperties } from 'react'
import { DragRail } from '@/components/naranja/DragRail'
import { FooterSlot, HeaderSlot } from '@/components/site/Chrome'
import { Roll } from '@/components/site/Roll'
import { metadataPara } from '@/lib/naranja/metadata'

export const metadata = metadataPara('/investors')

const idx = (i: number) => ({ '--i': i }) as CSSProperties

const COMO = [
  ['01', 'We find and plan the deal', 'We source the site, design the project and run the numbers before we ask anyone to join us.'],
  ['02', 'You invest alongside us', 'Investors come in as partners in a specific project, with the terms laid out clearly from the start.'],
  ['03', 'You follow it every month', 'A standardized report and your own portal show where the project stands, in plain numbers.'],
]

const TUDO = [
  ['01', 'Project stage'],
  ['02', 'Construction budget and amount drawn to date'],
  ['03', 'Your equity in the project'],
  ['04', 'Targeted sellout and timeline'],
  ['05', 'Monthly reports, always on file'],
]

const LINHA = [
  ['2015', 'The first project', 'A single 600 sq ft condominium in Jersey City.'],
  ['2018', '100 homes', '87 of the first 100 sold before they reached the market.'],
  ['2019', 'The double duplex', 'The first layout to give both top-floor homes a private roof deck.'],
  ['2022', 'The Baxter', 'Seven homes on Hancock Avenue, each customised for its buyer.'],
  ['2024', 'Sales in-house', 'Sales and marketing brought under one roof.'],
  ['2026', 'Ry Development', '$200M in development completed. A new name for the next eleven years.'],
]

function Slash() {
  return (
    <svg className="sl">
      <use href="#slash" />
    </svg>
  )
}

export default function Investors() {
  return (
    <div className="pg on" data-page="investors" id="home-3" data-fx="3">
      <section className="hero hx hi">
        <div className="ph">
          <img src="/assets/img/fullimg-new.jpg" alt="" />
        </div>
        <HeaderSlot />
        <h1 className="disp hero-t" aria-label="Your investment, in plain sight.">
          <span className="hl l1">
            <span className="hw a0">
              <span style={idx(0)}>Your investment,</span>
            </span>
          </span>
          <span className="hl l2">
            <span className="hw a">
              <span style={idx(1)}>in plain</span>
            </span>
            <span className="hw b mv">
              <span style={idx(2)}>sight.</span>
            </span>
          </span>
        </h1>
        <p className="lede">
          Straight numbers, monthly updates and honest answers, from the first day to the last.
        </p>
        <a className="xpb mbtn" href="#" data-roll data-wipe="cream" aria-label="Investor portal">
          <Roll text="Investor portal" />
        </a>
      </section>

      <section className="xs cr xhow">
        <div className="eyebrow rvh rv" style={{ '--d': '0ms' } as CSSProperties}>
          <Slash />
          From land to keys
        </div>
        <h2 className="disp ttl xh sp">
          <span className="ln" data-br="1">
            <span style={idx(0)}>How it</span>
          </span>
          <span className="ln">
            <span style={idx(1)}>works</span>
          </span>
        </h2>
        <div className="xg">
          {COMO.map(([n, b, p]) => (
            <div key={n} className="xit big rvh rv" style={{ '--d': '0ms' } as CSSProperties}>
              <em>{n}</em>
              <div className="tx">
                <b>{b}</b>
                <p>{p}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="inv">
        <h2 className="disp ttl rv sp" style={{ '--d': '0ms' } as CSSProperties}>
          <span className="ln" data-sp="1">
            <span style={idx(0)}>Everything about your</span>
          </span>
          <span className="ln">
            <span style={idx(1)}>investment, in one place.</span>
          </span>
        </h2>
        <ol>
          {TUDO.map(([n, t], k) => (
            <li key={n} className="rv" style={{ '--d': `${k * 110}ms` } as CSSProperties}>
              <em>{n}</em>
              <span>{t}</span>
            </li>
          ))}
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

      <div className="fullimg ph">
        <img src="/assets/img/fullimg-new.jpg" alt="" />
      </div>

      <section className="band ink b3 flow" aria-label="Eleven years of building it right">
        <div className="pin">
          <p className="disp r1">Eleven years of building it right</p>
          <p className="disp r2">Eleven years of building it right</p>
        </div>
      </section>

      <section className="xs dk xsp xdemo">
        <div className="eyebrow rvh ">
          <Slash />
          Try the portal.
        </div>
        <h2 className="disp ttl xh">See it before you decide.</h2>
        <div className="xim ph rvh">
          <img src="/assets/img/home-1.jpg" alt="" />
        </div>
        <div className="xgrp rvh">
          <p className="xpar">
            Explore the portal with sample data. Everything you see in the demo is fictional, and no
            real investor information is shown.
          </p>
          <div className="xbtn">
            <a className="btn mbtn" href="#" data-roll data-wipe="cream" aria-label="Open the demo">
              <Roll text="Open the demo" />
            </a>
          </div>
        </div>
      </section>

      <section className="xs cr xtrk xtl">
        <div className="eyebrow rvh ">
          <Slash />
          From land to keys
        </div>
        <h2 className="disp ttl xh">
          A team that
          <br />
          has built here
          <br />
          for 11 years.
        </h2>
        <div className="pager ">
          <div className="rule" />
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
            <span className="cnt">01/06</span>
          </div>
        </div>
        <div className="xvw rvh" data-cursor="Drag">
          <DragRail rotulo="A team that has built here for 11 years">
            <div className="xtk">
              {LINHA.map(([n, b, p]) => (
                <div key={n} className="xit big">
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

      <FooterSlot />
    </div>
  )
}
