import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { EfeitosDeTroca } from '@/components/naranja/EfeitosDeTroca'
import { HashRedirect } from '@/components/naranja/HashRedirect'
import { RevisaoStaging } from '@/components/naranja/RevisaoStaging'
import { Tracking } from '@/components/naranja/Tracking'
import { TrackingNoscript } from '@/components/naranja/TrackingNoscript'
import { ChromeProvider } from '@/components/site/Chrome'
import { SiteFooter } from '@/components/site/Footer'
import { MobileNav, SiteHeader } from '@/components/site/Header'
import { SiteFx } from '@/components/site/SiteFx'
import { envPublico } from '@/lib/naranja/env'
import { ambiente, metadataPara } from '@/lib/naranja/metadata'
import { planoDeRevisao } from '@/lib/naranja/revisao'
import { planoDeTracking } from '@/lib/naranja/tracking'
import { site } from '@/lib/site/config'
import hashes from '@/lib/site/hashes.json'
import { labels } from '@/lib/naranja/labels'
import './globals.css'
import '@/lib/site/transicao.css'

const plano = planoDeTracking(envPublico())
const planoRevisao = planoDeRevisao(envPublico())

/*
 * Before first paint: the js class; the curtain still covering after a swap (ry-cv, as the HTML's
 * cv-on); and, until the site's scripts are up (window.__ryFx), the HTML's page-link handler: the
 * dark curtain rises and the next page loads under it.
 */
const CEDO = `document.documentElement.classList.add("js");
try{if(sessionStorage.getItem("ry-cv")==="1"&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("cv-on")}catch(e){}
document.addEventListener("click",function(e){
var a=e.target&&e.target.closest&&e.target.closest("a[href]");
if(!a||(a.target&&a.target!=="_self")||a.hasAttribute("download"))return;
var u=new URL(a.href,location.href);
if(u.origin!==location.origin||u.pathname===location.pathname)return;
if(window.__ryGo){e.preventDefault();e.stopImmediatePropagation();return}
if(window.__ryFx||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
e.preventDefault();e.stopImmediatePropagation();
if(matchMedia("(prefers-reduced-motion: reduce)").matches){location.href=u.href;return}
window.__ryGo=1;
try{sessionStorage.setItem("ry-cv","1")}catch(_){}
var c=document.createElement("div");c.setAttribute("aria-hidden","true");
c.style.cssText="position:fixed;inset:0;z-index:2147483000;pointer-events:none;background-color:rgb(31,18,2)";
document.documentElement.appendChild(c);
c.animate([{transform:"translateY(100%)"},{transform:"none"}],{duration:900,easing:"cubic-bezier(0.76, 0, 0.24, 1)",fill:"both"});
setTimeout(function(){location.href=u.href},950);
},true);`

export const metadata: Metadata = {
  ...metadataPara('/'),
  metadataBase: new URL(ambiente.url),
  applicationName: site.marca,
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
}

export const viewport: Viewport = { themeColor: site.corTema }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={site.idioma} suppressHydrationWarning>
      <head>
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: adds the js class before first paint
          dangerouslySetInnerHTML={{ __html: CEDO }}
        />
      </head>
      <body data-document="index.html">
        <TrackingNoscript plano={plano} />
        <a href="#conteudo" className="nw-pular">
          {labels.skip}
        </a>
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <symbol id="slash" viewBox="0 0 8 16">
            <path d="M7 0 1 16" stroke="#FF5A18" strokeWidth="2" fill="none" />
          </symbol>
          <symbol id="arr-l" viewBox="0 0 20 20">
            <path d="M17 10H3m6-6-6 6 6 6" stroke="currentColor" strokeWidth="1.4" fill="none" />
          </symbol>
          <symbol id="arr-r" viewBox="0 0 20 20">
            <path d="M3 10h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.4" fill="none" />
          </symbol>
        </svg>
        <ChromeProvider header={<SiteHeader />} footer={<SiteFooter />}>
          <div className="wrap" id="conteudo">
            <main className="page">{children}</main>
          </div>
        </ChromeProvider>
        <MobileNav />
        <div className="intro" id="intro" aria-hidden="true" />
        <div className="il" id="il" aria-hidden="true">
          <span />
        </div>
        <div className="fxbar" id="fxbar" />
        <div className="pv" id="pv" aria-hidden="true" />
        <div className="cursor" aria-hidden="true">
          <span className="cd" />
        </div>
        <div className="cursor cw" aria-hidden="true">
          <span className="cl" />
        </div>
        <SiteFx />
        <EfeitosDeTroca />
        <HashRedirect mapa={hashes} />
        <Tracking plano={plano} textos={site.consentimento} />
        <RevisaoStaging plano={planoRevisao} />
      </body>
    </html>
  )
}
