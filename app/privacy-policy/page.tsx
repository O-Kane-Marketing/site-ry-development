import type { CSSProperties } from 'react'
import { FooterSlot, HeaderSlot } from '@/components/site/Chrome'
import { metadataPara } from '@/lib/naranja/metadata'
import { privacy } from '@/lib/site/privacy'

export const metadata = metadataPara('/privacy-policy')

const idx = (i: number) => ({ '--i': i }) as CSSProperties

function Slash() {
  return (
    <svg className="sl">
      <use href="#slash" />
    </svg>
  )
}

export default function PrivacyPolicy() {
  const { contact } = privacy
  return (
    <div className="pg on" data-page="privacy" id="home-3" data-fx="3">
      <section className="hero hx ct lg-hero">
        <HeaderSlot />
        <h1 className="disp hero-t" aria-label="Privacy Policy">
          <span className="hl l1">
            <span className="hw a0">
              <span style={idx(0)}>Privacy</span>
            </span>
          </span>
          <span className="hl l2">
            <span className="hw a">
              <span style={idx(1)}>Policy</span>
            </span>
          </span>
        </h1>
      </section>

      <section className="xs cr lg">
        <div className="eyebrow">
          <Slash />
          Effective {privacy.effective}
        </div>
        <div className="lg-body">
          {privacy.blocks.map((b) => (
            <article key={b.title} className="lg-block">
              <h2>{b.title}</h2>
              {b.body.map((p, i) =>
                Array.isArray(p) ? (
                  // biome-ignore lint/suspicious/noArrayIndexKey: static copy
                  <ul key={i}>
                    {p.map((li) => (
                      <li key={li}>{li}</li>
                    ))}
                  </ul>
                ) : (
                  // biome-ignore lint/suspicious/noArrayIndexKey: static copy
                  <p key={i}>{p}</p>
                ),
              )}
            </article>
          ))}
          <article className="lg-block">
            <h2>Contact us</h2>
            <p>
              If you have any questions about this Privacy Policy or wish to exercise your privacy
              rights, please contact us:
            </p>
            <dl>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </dd>
              <dt>Phone</dt>
              <dd>
                <a href={contact.phoneHref}>{contact.phone}</a>
              </dd>
              <dt>Company</dt>
              <dd>{privacy.company}</dd>
              <dt>Mailing address</dt>
              <dd>{contact.address}</dd>
            </dl>
            <p>This Privacy Policy is governed by the laws of the State of {privacy.governingLaw}.</p>
          </article>
        </div>
      </section>

      <FooterSlot />
    </div>
  )
}
