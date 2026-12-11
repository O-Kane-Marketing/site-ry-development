/**
 * Route of the collection `project` (ADR-033): one static page per project, rendering the item
 * root and the sections of the HTML's project page with the item's data. Project content belongs
 * to `lib/site/colecoes/project.ts` (filled from Sanity at build), never to this file.
 */
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { type CSSProperties, Fragment } from 'react'
import { RaizDoItem } from '@/components/naranja/RaizDoItem'
import { SiteForm } from '@/components/naranja/SiteForm'
import { FooterSlot, HeaderSlot } from '@/components/site/Chrome'
import { ProjectGallery } from '@/components/site/project/ProjectGallery'
import { Roll } from '@/components/site/Roll'
import { itemPorSlug, paramsDosItens } from '@/lib/naranja/colecao'
import { metadataPara } from '@/lib/naranja/metadata'
import { itens } from '@/lib/site/colecoes/project'
import { carregarProjetos } from '@/lib/site/sanity-live'

export const dynamicParams = false

export function generateStaticParams() {
  return paramsDosItens(itens)
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  return metadataPara(`/project/${slug}`)
}

const idx = (i: number) => ({ '--i': i }) as CSSProperties

/** A text field with line breaks, as the HTML's `<br>`. */
function Lines({ text }: { text: string }) {
  return text.split('\n').map((line, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: lines of one text
    <Fragment key={i}>
      {i > 0 && <br />}
      {line}
    </Fragment>
  ))
}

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

export default async function Project({ params }: Props) {
  const { slug } = await params
  const item = itemPorSlug(await carregarProjetos(), slug)
  if (!item) notFound()
  const c = item.campos
  const linhas = c.hero_title
    ? c.hero_title.split('\n')
    : [item.titulo, ...(c.subtitle ? [c.subtitle] : [])]
  // As the HTML: the hero_title pages read "Title, Neighborhood, City"; the others "Title, Subtitle".
  const rotulo = c.hero_title
    ? `${item.titulo}, ${c.location.map((l) => l.text).join(' ')}`
    : [item.titulo, c.subtitle].filter(Boolean).join(', ')
  return (
    <RaizDoItem raiz={item.raiz}>
      <section className="hero pjh">
        <HeaderSlot />
        <div className="pjt">
          <h1 className="disp hero-t" aria-label={rotulo}>
            {linhas.map((linha, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: lines of one title
              <span key={i} className={`hl l${i + 1}`}>
                <span className={i === 0 ? 'hw a0' : 'hw a'}>
                  <span style={idx(i)}>{linha}</span>
                </span>
              </span>
            ))}
            <span className={`hl l${linhas.length + 1}`}>
              {c.location.map((l, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: words of one line
                <span key={i} className="hw b mv loc">
                  <span style={idx(linhas.length + i)}>{l.text}</span>
                </span>
              ))}
            </span>
          </h1>
        </div>
        <div className="pjm">
          <div className="eyebrow rvh ">
            <Slash />
            {c.stats_label}
          </div>
          <div className="pjd">
            {c.stats.map((n, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: editable list
              <div key={i} className="pjr">
                <span>{n.label}</span>
                <span>{n.value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {c.cover && (
        <section className="pjimg">
          <div className="ph">
            <img src={c.cover.src} alt={c.cover.alt} />
          </div>
        </section>
      )}

      <section className="xs cr pjov">
        <div className="eyebrow rvh ">
          <Slash />
          {c.overview_label}
        </div>
        <h2 className="disp ttl xh">{c.overview_title}</h2>
        <div className="pjb">
          <p className="pjp rvh">{c.overview_text}</p>
          <ul className="pjl rvh">
            {c.highlights.map((d, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: editable list
              <li key={i}>
                <em>{d.number}</em>
                <span>{d.text}</span>
              </li>
            ))}
          </ul>
          <div className="xbtn">
            <a className="btn mbtn" href={c.site_link.href} data-roll data-wipe="ink" aria-label={c.site_link.texto}>
              <Roll text={c.site_link.texto} />
            </a>
          </div>
        </div>
      </section>

      {c.gallery.length > 0 && (
        <section className="pjg" aria-label="Project gallery">
          <ProjectGallery imagens={c.gallery.map((g) => g.image)} />
        </section>
      )}

      <section className="xs dk pjmore">
        <div className="eyebrow rvh ">
          <Slash />
          {c.more_label}
        </div>
        <h2 className="disp ttl xh">
          <Lines text={c.more_title} />
        </h2>
        <div className="pjgrid">
          {c.more.map((m, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: editable list
            <Link key={i} className="fig2 sm rvh" href={m.link.href} data-cursor="View Project">
              <div className="ph">
                <img src={m.photo.src} alt={m.photo.alt} />
              </div>
              <figcaption className="cap">
                <span>{m.link.texto}</span>
                <span>{m.category}</span>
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
            <a className="cta" href="mailto:joe@rydevelopmentjc.com">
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
    </RaizDoItem>
  )
}
