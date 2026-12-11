import type { CSSProperties } from 'react'
import { SiteForm } from '@/components/naranja/SiteForm'
import { FooterSlot, HeaderSlot } from '@/components/site/Chrome'
import { ContactFields } from '@/components/site/contact/ContactFields'
import { metadataPara } from '@/lib/naranja/metadata'
import { EMAIL, MAPS, PHONE, PHONE_HREF } from '@/lib/site/contact'

export const metadata = metadataPara('/contact')

const idx = (i: number) => ({ '--i': i }) as CSSProperties

function Slash() {
  return (
    <svg className="sl">
      <use href="#slash" />
    </svg>
  )
}

export default function Contact() {
  return (
    <div className="pg on" data-page="contact" id="home-3" data-fx="3">
      <section className="hero hx ct">
        <HeaderSlot />
        <h1
          className="disp hero-t"
          aria-label="Have a project in mind, an idea to explore? We’d love to hear from you."
        >
          <span className="hl l1">
            <span className="hw a0">
              <span style={idx(0)}>Have a project in</span>
            </span>
          </span>
          <span className="hl l2">
            <span className="hw a">
              <span style={idx(1)}>mind, an idea to</span>
            </span>
          </span>
          <span className="hl l3">
            <span className="hw a">
              <span style={idx(2)}>explore?</span>
            </span>
            <span className="hw b mv">
              <span style={idx(3)}>We’d love to</span>
            </span>
          </span>
          <span className="hl l4">
            <span className="hw b mv">
              <span style={idx(4)}>hear from you.</span>
            </span>
          </span>
        </h1>
      </section>

      <section className="xs dk xct xmsg" aria-labelledby="ct-h">
        <div className="eyebrow rvh ">
          <Slash />
          Message us
        </div>
        <div className="xcc">
          <h2 className="disp ttl xh" id="ct-h">
            Let’s talk
          </h2>
          <SiteForm formId="contact" className="cform" botao={null}>
            <ContactFields />
          </SiteForm>
        </div>
      </section>

      <section className="xs dk xct xoff" aria-labelledby="of-h">
        <div className="eyebrow rvh ">
          <Slash />
          Office
        </div>
        <div className="xcc">
          <h2 className="disp ttl xh" id="of-h">
            Jersey City
          </h2>
          <div className="ocols">
            <div>
              <p>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </p>
              <p>
                <a href={PHONE_HREF}>{PHONE}</a>
              </p>
              <p>
                <a href={MAPS} target="_blank" rel="noopener">
                  15 Central Ave, Suite 202
                  <br />
                  Jersey City, New Jersey
                  <br />
                  07306, USA
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      <FooterSlot />
    </div>
  )
}
